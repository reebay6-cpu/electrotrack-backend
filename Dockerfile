
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y \
    g++ \
    libcpp-httplib-dev \
    nlohmann-json3-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY . .

RUN g++ -std=c++17 server.cpp -o electrotrack -lcpp-httplib -pthread

CMD ["./electrotrack"]
