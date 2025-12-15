const { Client } = require("@elastic/elasticsearch");

console.log(  {
    username: process.env.ELASTIC_USER,
    password: process.env.ELASTIC_PASSWORD,
  }
)
const client = new Client({
  node: "http://localhost:9200",
  // auth: {
  //   username: process.env.ELASTIC_USER,
  //   password: process.env.ELASTIC_PASSWORD,
  // },
  // tls: {
  //   rejectUnauthorized: false,
  // },
});

module.exports = client;
