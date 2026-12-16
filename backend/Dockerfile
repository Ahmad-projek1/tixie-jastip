FROM rust:1-bookworm AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock *.sql ./
COPY src ./src
RUN cargo build --locked --release
FROM debian:bookworm-slim
COPY --from=build /app/target/release/tixie /usr/local/bin/tixie
USER 65532:65532
ENV PORT=8080
CMD ["/usr/local/bin/tixie"]
