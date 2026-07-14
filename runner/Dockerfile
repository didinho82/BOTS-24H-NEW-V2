FROM node:20-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends git python3 python3-pip python3-venv ca-certificates \
    && ln -sf /usr/bin/python3 /usr/local/bin/python \
    && ln -sf /usr/bin/pip3 /usr/local/bin/pip \
    && rm -rf /var/lib/apt/lists/*

ENV PIP_BREAK_SYSTEM_PACKAGES=1

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY index.js ./

ENV BOTS_DIR=/data/bots
VOLUME ["/data"]

CMD ["node", "index.js"]
