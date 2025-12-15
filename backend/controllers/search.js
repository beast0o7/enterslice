const client = require('../config.js/elastic');

exports.searchData = async (req, res) => {
  try {
    const {
      query = '',
      category,
      author,
      page = 1,
      size = 10,
    } = req.body || {};
    const from = (Math.max(1, page) - 1) * size;

    const must = [];
    const should = [];

    if (query && query.trim().length > 0) {
      should.push({
        multi_match: {
          query,
          fields: ['title^3', 'author^2'],
          type: 'best_fields',
          fuzziness: 'AUTO',
          operator: 'and',
        },
      });
      should.push({
        multi_match: {
          query,
          fields: ['title.phonetic^2', 'author.phonetic'],
          type: 'cross_fields',
          operator: 'and',
        },
      });

      should.push({
        match_phrase_prefix: {
          title: {
            query,
            slop: 2,
          },
        },
      });

      must.push({
        bool: {
          should,
          minimum_should_match: 1,
        },
      });
    }

    if (category) {
      must.push({ term: { category } });
    }

    if (author) {
      must.push({
        match: { author },
      });
    }

    const esQuery = {
      index: 'books',
      from,
      size,
      body: {
        query: must.length ? { bool: { must } } : { match_all: {} },
        aggs: {
          by_author: {
            terms: { field: 'author.keyword', size: 10 },
          },
          by_year: {
            terms: {
              field: 'published_year',
              size: 20,
              order: { _key: 'desc' },
            },
          },
          by_category: {
            terms: {
              field: 'category',
              // size: 10,
            },
          },
        },
        highlight: {
          fields: { title: {}, author: {} },
        },
      },
    };

    const body = await client.search(esQuery);

    const results = body.hits.hits.map((h) => ({
      id: h._id,
      score: h._score,
      ...h._source,
      highlight: h.highlight,
    }));

    res.json({
      total: body.hits.total.value,
      page,
      size,
      results,
      aggregations: {
        by_author: body.aggregations.by_author.buckets,
        by_year: body.aggregations.by_year.buckets,
        by_category: body.aggregations.by_category.buckets
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.autoComplete = async (req, res) => {
  try {
    const q = req.query.q || '';
    if (!q) return res.json({ suggestions: [] });
    console.log(q);
    const body = await client.search({
      index: 'books',
      body: {
        suggest: {
          title_suggest: {
            prefix: q,
            completion: {
              field: 'title_suggest',
              size: 5,
            },
          },
        },
      },
    });

    const options = (body.suggest.title_suggest[0].options || []).map(
      (o) => o.text
    );
    res.json({ suggestions: options });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
