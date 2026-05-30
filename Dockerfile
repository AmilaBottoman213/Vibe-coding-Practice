FROM node:24-slim

# Create app directory
WORKDIR /usr/src/app

# Install dependencies first (leverage Docker cache)
COPY package.json package-lock.json* ./

# Use npm ci if lockfile exists, otherwise npm install
RUN if [ -f package-lock.json ]; then npm ci --production=false --no-audit --no-fund; else npm install --no-audit --no-fund; fi

# Copy the rest of the files
COPY . .

# Expose port
EXPOSE 3000

# Default command for development (overridden by docker-compose for live install)
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0", "--port", "3000"]
