FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

# We don't copy all files here because we use volumes in dev
CMD ["npm", "run", "dev", "--", "--host"]
