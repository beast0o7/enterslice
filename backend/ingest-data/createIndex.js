const { Client } = require('@elastic/elasticsearch');

const client = new Client({
  node: 'http://localhost:9200',
  // auth: {
  //   username: process.env.ELASTIC_USER,
  //   password: process.env.ELASTIC_PASSWORD,
  // },
  // tls: {
  //   rejectUnauthorized: false,
  // },
}); // add auth if needed

async function run() {
  // delete if exists

  try {
  } catch (error) {}
  await client.indices.delete({ index: 'books' }).catch(() => {});

  // create index with phonetic analyzer
  await client.indices.create({
    index: 'books',
    body: {
      settings: {
        analysis: {
          analyzer: {
            phonetic_analyzer: {
              tokenizer: 'standard',
              filter: ['lowercase', 'asciifolding', 'my_phonetic'],
            },
          },
          filter: {
            my_phonetic: {
              type: 'phonetic',
              encoder: 'metaphone',
              replace: false,
            },
          },
        },
      },
      mappings: {
        properties: {
          title: {
            type: 'text',
            fields: {
              phonetic: { type: 'text', analyzer: 'phonetic_analyzer' },
            },
          },
          author: {
            type: 'text',
            fields: {
              phonetic: { type: 'text', analyzer: 'phonetic_analyzer' },
              keyword: {
                type: 'keyword',
                ignore_above: 256,
              },
            },
          },
          category: { type: 'keyword' },
          published_date: { type: 'date' },
          published_year: { type: 'integer' },
          title_suggest: { type: 'completion' },
        },
      },
    },
  });

  console.log('Index created');
  require('./ingestData')
}

run().catch(console.error);
