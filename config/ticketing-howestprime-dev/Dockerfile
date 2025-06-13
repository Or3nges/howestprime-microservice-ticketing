FROM denoland/deno:2.2.6

WORKDIR /app

COPY . .
RUN rm -rf node_modules && rm -rf data && deno cache src/Main/Main.ts

CMD ["run", "--allow-env", "--allow-net", "--allow-read", "--allow-write", "--allow-run", "--allow-sys", "src/Main/Main.ts"]
