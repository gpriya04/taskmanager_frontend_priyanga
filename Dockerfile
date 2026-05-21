# Use official light Node image
FROM node:18-alpine

# Set work directory
WORKDIR /app

# Install dependencies config first to leverage Docker cache
COPY package*.json /app/
RUN npm install

# Copy frontend source project files
COPY . /app/

# Expose port 3000
EXPOSE 3000

# Command to run Next.js application in development mode with hot reloading
CMD ["npm", "run", "dev"]
