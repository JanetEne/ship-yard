FROM node:20-alpine

RUN apk add --no-cache python3 make g++ curl bash git tar

# Install Railpack
RUN curl -sSL https://railpack.com/install.sh | bash

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["node", "--loader", "ts-node/esm", "src/index.ts"]