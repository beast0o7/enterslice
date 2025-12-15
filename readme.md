Tools Required (node v22, docker)

I. Build and Run Elasticsearch with docker
Build the Docker Image: Use your local Dockerfile to build an Elasticsearch image with the tag elasticsearch-phonetic.

cd elastic-docker
docker build -t elasticsearch-phonetic . 

Run the Elasticsearch Container: Start the container in detached mode (-d), expose port 9200, and disable all security.

docker run -d \
  --name elasticsearch \
  -p 9200:9200 \
  -e "discovery.type=single-node" \
  -e "xpack.security.enabled=false" \
  -e "xpack.security.http.ssl.enabled=false" \
  -e "xpack.security.transport.ssl.enabled=false" \
  elasticsearch-phonetic



II. Set Up and Run the Backend

Install Dependencies: Navigate to the backend directory and install the necessary Node.js packages.

cd backend
npm install

Create Index and Ingest Data: Run the script to create the Elasticsearch index and add initial/dummy data.

node ingest-data/createIndex.js

Start the Backend Server: Run the main backend application file.

node app.js



III. Set Up and Run the Frontend (New Terminal)
Open a New Terminal Window.

Install Dependencies: Navigate to the frontend directory and install the necessary Node.js packages.

cd frontend
npm install

Start the Frontend Application:

npm start