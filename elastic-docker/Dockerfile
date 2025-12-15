# docker-elastic/Dockerfile
FROM docker.elastic.co/elasticsearch/elasticsearch:8.10.0

USER root

# Install phonetic plugin
RUN /usr/share/elasticsearch/bin/elasticsearch-plugin install analysis-phonetic --batch

USER elasticsearch

# docker build -t elasticsearch-phonetic .
# docker run -d   --name elasticsearch   -p 9200:9200   -e "discovery.type=single-node"   -e "xpack.security.enabled=false"   -e "xpack.security.http.ssl.enabled=false"   -e "xpack.security.transport.ssl.enabled=false"   elasticsearch-phonetic