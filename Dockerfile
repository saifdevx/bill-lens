# The backend only. The website itself is static files (npm run build) and can live on any host.
# The server has no dependencies, so there is nothing to install.
FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080
COPY package.json ./
COPY server ./server
USER node
EXPOSE 8080
# Pass GEMINI_API_KEY and the other variables when starting the container, never here
CMD ["node", "server/node.mjs"]
