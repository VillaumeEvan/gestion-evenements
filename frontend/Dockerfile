FROM node:20-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ARG ENABLE_LOCAL_API_PROXY=false
ENV ENABLE_LOCAL_API_PROXY=$ENABLE_LOCAL_API_PROXY
RUN npm run build

FROM node:20-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
EXPOSE 3000
CMD ["npm","run","start"]