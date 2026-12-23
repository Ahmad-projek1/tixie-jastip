use axum::{
    http::{HeaderMap, StatusCode},
    routing::{get, post},
    Json, Router,
};
use serde_json::{json, Value};
use std::env::var;
type ErrCode = StatusCode;
const BAD: ErrCode = StatusCode::BAD_GATEWAY;
fn config(k: &str) -> Result<String, ErrCode> {
    var(k)
        .ok()
        .filter(|s| !s.is_empty())
        .ok_or(StatusCode::SERVICE_UNAVAILABLE)
}
async fn db() -> Result<tokio_postgres::Client, ErrCode> {
    let (c, connection) = tokio_postgres::connect(&config("DATABASE_URL")?, tokio_postgres::NoTls)
        .await
        .map_err(|_| BAD)?;
    tokio::spawn(async move {
        let _ = connection.await;
    });
    Ok(c)
}
// Both adapters use the same transactional SQL functions. Only the API holds the service key.
async fn rpc(name: &str, arg: Value) -> Result<Value, ErrCode> {
    if let Ok(base) = config("SUPABASE_URL") {
        let key = config("SUPABASE_SERVICE_KEY")?;
        let mut req = reqwest::Client::new()
            .post(format!("{base}/rest/v1/rpc/{name}"))
            .header("apikey", &key)
            .timeout(std::time::Duration::from_secs(18));
        if !key.starts_with("sb_secret_") {
            req = req.bearer_auth(key);
        }
        let body = if name == "tixie_catalog" {
            json!({"kind":arg})
        } else {
            json!({"payload":arg})
        };
        req.json(&body)
            .send()
            .await
            .map_err(|_| BAD)?
            .error_for_status()
            .map_err(|_| BAD)?
            .json()
            .await
            .map_err(|_| BAD)
    } else {
        let client = db().await?;
        let response = if name == "tixie_catalog" {
            client
                .query_one(
                    "select public.tixie_catalog($1)",
                    &[&arg.as_str().ok_or(BAD)?],
                )
                .await
        } else {
            client
                .query_one("select public.tixie_ledger($1)", &[&arg])
                .await
        };
        Ok(response.map_err(|_| BAD)?.get(0))
    }
}
async fn ledger(
    h: HeaderMap,
    Json(payload): Json<Value>,
) -> Result<impl axum::response::IntoResponse, ErrCode> {
    if h.get("authorization").and_then(|v| v.to_str().ok())
        != Some(&format!("Bearer {}", config("CATALOG_TOKEN")?))
    {
        return Err(StatusCode::UNAUTHORIZED);
    }
    if !matches!(
        payload["action"].as_str(),
        Some("load" | "save" | "remove" | "restore" | "import" | "backup")
    ) {
        return Err(StatusCode::BAD_REQUEST);
    }
    Ok((
        [("cache-control", "private, no-store")],
        Json(rpc("tixie_ledger", payload).await?),
    ))
}
async fn inventory(
    kind: &str,
    sku: &str,
    item: &Value,
    delete: bool,
) -> Result<StatusCode, ErrCode> {
    let result = rpc(
        "tixie_ledger",
        json!({"action":"inventory","table":kind,"sku":sku,"row":item,"remove":delete}),
    )
    .await?;
    if result["ok"] == true {
        Ok(StatusCode::NO_CONTENT)
    } else {
        Err(StatusCode::CONFLICT)
    }
}
async fn catalog(
    axum::extract::Path(kind): axum::extract::Path<String>,
) -> Result<Json<Vec<Value>>, ErrCode> {
    if !matches!(kind.as_str(), "products" | "ads" | "rentals" | "rentalads") {
        return Err(StatusCode::NOT_FOUND);
    }
    let mut list: Vec<Value> = if matches!(kind.as_str(), "products" | "rentals") {
        serde_json::from_value(rpc("tixie_catalog", json!(kind)).await?).map_err(|_| BAD)?
    } else if let Ok(url) = config("SUPABASE_URL") {
        let key = config("SUPABASE_SERVICE_KEY")?;
        let request = reqwest::Client::new()
            .get(format!("{url}/rest/v1/{kind}?select=sku,item"))
            .header("apikey", &key);
        let request = if key.starts_with("sb_secret_") {
            request
        } else {
            request.bearer_auth(&key)
        };
        let rows: Vec<Value> = request
            .send()
            .await
            .map_err(|_| BAD)?
            .error_for_status()
            .map_err(|_| BAD)?
            .json()
            .await
            .map_err(|_| BAD)?;
        rows.into_iter()
            .map(|mut r| {
                r["item"]["id"] = r["sku"].clone();
                r["item"].take()
            })
            .collect()
    } else {
        db().await?
            .query(
                &format!("select item || jsonb_build_object('id',sku) from {kind}"),
                &[],
            )
            .await
            .map_err(|_| BAD)?
            .iter()
            .map(|r| r.get(0))
            .collect()
    };
    if let Ok(base) = config("STORAGE_PUBLIC_URL") {
        for p in &mut list {
            if p["image"] == "" {
                continue;
            }
            if p["image"].as_str().unwrap_or("").contains(':') {
                continue;
            }
            p["image"] = json!(format!(
                "{}/{}",
                base.trim_end_matches('/'),
                p["image"].as_str().ok_or(BAD)?
            ));
        }
    }
    Ok(Json(list))
}
async fn notify(h: HeaderMap, Json(order): Json<Value>) -> Result<StatusCode, ErrCode> {
    if h.get("authorization").and_then(|v| v.to_str().ok())
        != Some(&format!("Bearer {}", config("ADMIN_TOKEN")?))
    {
        return Err(StatusCode::UNAUTHORIZED);
    }
    let reference = order["reference"]
        .as_str()
        .filter(|s| !s.is_empty() && s.len() < 80)
        .ok_or(StatusCode::BAD_REQUEST)?;
    reqwest::Client::new().post(format!("https://graph.facebook.com/{}/{}/messages",config("GRAPH_VERSION")?,config("WA_PHONE_ID")?)).bearer_auth(config("WA_TOKEN")?).json(&json!({"messaging_product":"whatsapp","to":config("WA_ADMIN")?,"type":"template","template":{"name":config("WA_TEMPLATE")?,"language":{"code":"id"},"components":[{"type":"body","parameters":[{"type":"text","text":reference}]}]}})).send().await.map_err(|_|BAD)?.error_for_status().map_err(|_|BAD)?;
    Ok(StatusCode::ACCEPTED)
}
#[tokio::main]
async fn main() {
    if var("INIT_DEMO").is_ok() {
        db().await
            .unwrap()
            .batch_execute(include_str!("../schema.sql"))
            .await
            .unwrap();
    }
    if var("DATABASE_URL").is_ok() {
        db().await
            .unwrap()
            .batch_execute(include_str!("../ads.sql"))
            .await
            .unwrap();
    }
    if var("SEED_EXAMPLES").is_ok() {
        db().await
            .unwrap()
            .batch_execute(include_str!("../example.sql"))
            .await
            .unwrap();
    }
    let server = tokio::net::TcpListener::bind(var("BIND").unwrap_or_else(|_| {
        var("PORT")
            .map(|port| format!("0.0.0.0:{port}"))
            .unwrap_or_else(|_| "127.0.0.1:4200".into())
    }))
    .await
    .unwrap();
    axum::serve(
        server,
        Router::new()
            .route("/health", get(|| async { "ok" }))
            .route("/{kind}", get(catalog).post(change))
            .route("/notify", post(notify))
            .route("/admin/ledger", post(ledger)),
    )
    .await
    .unwrap();
}
async fn change(
    axum::extract::Path(kind): axum::extract::Path<String>,
    h: HeaderMap,
    Json(data): Json<Value>,
) -> Result<StatusCode, ErrCode> {
    if h.get("authorization").and_then(|v| v.to_str().ok())
        != Some(&format!("Bearer {}", config("CATALOG_TOKEN")?))
    {
        return Err(StatusCode::UNAUTHORIZED);
    }
    if !matches!(kind.as_str(), "products" | "ads" | "rentals" | "rentalads") {
        return Err(StatusCode::NOT_FOUND);
    }
    let id = data["id"]
        .as_str()
        .filter(|s| {
            !s.is_empty()
                && s.chars()
                    .all(|c| c.is_ascii_alphanumeric() || "._-".contains(c))
        })
        .ok_or(StatusCode::BAD_REQUEST)?;
    let mut item = data["item"].clone();
    let delete = data["delete"] == true;
    if !delete && !item.is_object() {
        return Err(StatusCode::BAD_REQUEST);
    }
    if let Ok(url) = config("SUPABASE_URL") {
        let key = config("SUPABASE_SERVICE_KEY")?;
        let http = reqwest::Client::new();
        if !delete {
            if let Some(image) = item["image"].as_str().filter(|s| s.starts_with("data:")) {
                use base64::Engine;
                let (mime, payload) = image
                    .strip_prefix("data:")
                    .and_then(|s| s.split_once(";base64,"))
                    .ok_or(StatusCode::BAD_REQUEST)?;
                let ext = match mime {
                    "image/webp" => "webp",
                    "image/jpeg" => "jpg",
                    "image/png" => "png",
                    _ => return Err(StatusCode::BAD_REQUEST),
                };
                let bytes = base64::engine::general_purpose::STANDARD
                    .decode(payload)
                    .map_err(|_| StatusCode::BAD_REQUEST)?;
                let stamp = std::time::SystemTime::now()
                    .duration_since(std::time::UNIX_EPOCH)
                    .map_err(|_| BAD)?
                    .as_nanos();
                let path = format!("tixies-images/{kind}/{stamp}.{ext}");
                let request = http
                    .post(format!("{url}/storage/v1/object/{path}"))
                    .header("apikey", &key)
                    .header("Content-Type", mime)
                    .body(bytes);
                let request = if key.starts_with("sb_secret_") {
                    request
                } else {
                    request.bearer_auth(&key)
                };
                request
                    .send()
                    .await
                    .map_err(|_| BAD)?
                    .error_for_status()
                    .map_err(|_| BAD)?;
                item["image"] = json!(format!("{url}/storage/v1/object/public/{path}"));
            }
        }
        if matches!(kind.as_str(), "products" | "rentals") {
            return inventory(&kind, id, &item, delete).await;
        }
        let base = format!("{url}/rest/v1/{kind}");
        let req = if delete {
            http.delete(format!("{base}?sku=eq.{id}"))
        } else {
            http.post(base)
                .header("Prefer", "resolution=merge-duplicates")
                .json(&json!({"sku":id,"item":item}))
        };
        let req = req.header("apikey", &key);
        let req = if key.starts_with("sb_secret_") {
            req
        } else {
            req.bearer_auth(key)
        };
        req.send()
            .await
            .map_err(|_| BAD)?
            .error_for_status()
            .map_err(|_| BAD)?;
    } else {
        if matches!(kind.as_str(), "products" | "rentals") {
            return inventory(&kind, id, &item, delete).await;
        }
        let c = db().await?;
        if delete {
            c.execute(&format!("delete from {kind} where sku=$1"), &[&id])
                .await
                .map_err(|_| BAD)?;
        } else {
            c.execute(&format!("insert into {kind}(sku,item) values($1,$2) on conflict(sku) do update set item=excluded.item"),&[&id,&item]).await.map_err(|_|BAD)?;
        }
    }
    Ok(StatusCode::NO_CONTENT)
}
