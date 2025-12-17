FROM node:20-alpine
WORKDIR /app

# Install dependencies first (including dev for nodemon)
COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 4000
CMD ["npm", "run", "dev"]
