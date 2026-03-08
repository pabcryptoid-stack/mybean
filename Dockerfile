FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application files
COPY bot.js .
COPY .env .env.example ./

# Create .env if it doesn't exist (Railway will inject via environment variables)
RUN cp .env.example .env || true

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "console.log('ok')" || exit 1

# Start the bot
CMD ["npm", "start"]
