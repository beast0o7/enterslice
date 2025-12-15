const { Client } = require("@elastic/elasticsearch");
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

//dumm data
const sampleBooks = [
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    category: "Fiction",
    published_date: "1925-04-10",
  },
  {
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    category: "Fiction",
    published_date: "1960-07-11",
  },
  {
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    category: "Education",
    published_date: "2009-07-31",
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
    published_date: "2008-08-11",
  },
  {
    title: "Eloquent JavaScript",
    author: "Marijn Haverbeke",
    category: "Programming",
    published_date: "2018-12-04",
  },
  {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt",
    category: "Programming",
    published_date: "1999-10-20",
  },
  {
    title: "Harry Potter and the Sorcerer's Stone",
    author: "J.K. Rowling",
    category: "Fantasy",
    published_date: "1997-06-26",
  },
  {
    title: "1984",
    author: "George Orwell",
    category: "Dystopian",
    published_date: "1949-06-08",
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    category: "Romance",
    published_date: "1813-01-28",
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    category: "Fantasy",
    published_date: "1937-09-21",
  },
  {
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    category: "History",
    published_date: "2011-01-01",
  },
  {
    title: "Design Patterns: Elements of Reusable Object-Oriented Software",
    author: "Erich Gamma",
    category: "Programming",
    published_date: "1994-10-21",
  },
  {
    title: "The Lord of the Rings: The Fellowship of the Ring",
    author: "J.R.R. Tolkien",
    category: "Fantasy",
    published_date: "1954-07-29",
  },
  {
    title: "Cosmos",
    author: "Carl Sagan",
    category: "Science",
    published_date: "1980-01-01",
  },
  {
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    category: "Science",
    published_date: "1988-04-01",
  },
  {
    title: "The Catcher in the Rye",
    author: "J.D. Salinger",
    category: "Fiction",
    published_date: "1951-07-16",
  },
  {
    title: "Gone Girl",
    author: "Gillian Flynn",
    category: "Thriller",
    published_date: "2012-06-05",
  },
  {
    title: "The Girl with the Dragon Tattoo",
    author: "Stieg Larsson",
    category: "Thriller",
    published_date: "2005-08-01",
  },
  {
    title: "Where the Crawdads Sing",
    author: "Delia Owens",
    category: "Fiction",
    published_date: "2018-08-14",
  },
  {
    title: "The Road",
    author: "Cormac McCarthy",
    category: "Post-Apocalyptic",
    published_date: "2006-09-26",
  },
  {
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    category: "Psychology",
    published_date: "2011-10-25",
  },
  {
    title: "Educated: A Memoir",
    author: "Tara Westover",
    category: "Biography",
    published_date: "2018-02-06",
  },
  {
    title: "The Selfish Gene",
    author: "Richard Dawkins",
    category: "Science",
    published_date: "1976-09-21",
  },
  {
    title: "Data Structures and Algorithms in Java",
    author: "Robert Lafore",
    category: "Programming",
    published_date: "2002-09-24",
  },
  {
    title: "The Joy of Cooking",
    author: "Irma S. Rombauer",
    category: "Cooking",
    published_date: "1931-01-01",
  },
  {
    title: "Dune",
    author: "Frank Herbert",
    category: "Science Fiction",
    published_date: "1965-08-01",
  },
  {
    title: "Neuromancer",
    author: "William Gibson",
    category: "Science Fiction",
    published_date: "1984-07-01",
  },
  {
    title: "The Hitchhiker's Guide to the Galaxy",
    author: "Douglas Adams",
    category: "Science Fiction",
    published_date: "1979-10-12",
  },
  {
    title: "The Name of the Wind",
    author: "Patrick Rothfuss",
    category: "Fantasy",
    published_date: "2007-03-27",
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    category: "Self-Help",
    published_date: "2018-10-16",
  },
  {
    title: "Deep Work: Rules for Focused Success in a Distracted World",
    author: "Cal Newport",
    category: "Self-Help",
    published_date: "2016-01-05",
  },
  {
    title: "Becoming",
    author: "Michelle Obama",
    category: "Biography",
    published_date: "2018-11-13",
  },
  {
    title: "The Nightingale",
    author: "Kristin Hannah",
    category: "Historical Fiction",
    published_date: "2015-03-03",
  },
  {
    title: "Circe",
    author: "Madeline Miller",
    category: "Mythology",
    published_date: "2018-04-10",
  },
  {
    title: "Kitchen Confidential: Adventures in the Culinary Underbelly",
    author: "Anthony Bourdain",
    category: "Memoir",
    published_date: "2000-05-22",
  },
  {
    title: "Algorithms Unlocked",
    author: "Thomas H. Cormen",
    category: "Education",
    published_date: "2013-05-01",
  },
  {
    title: "Code Complete",
    author: "Steve McConnell",
    category: "Programming",
    published_date: "2004-06-09",
  },
];

async function run() {
  const body = sampleBooks.flatMap((doc) => {
    const year = new Date(doc.published_date).getFullYear();
    return [
      { index: { _index: "books" } },
      { ...doc, published_year: year, title_suggest: { input: [doc.title] } },
    ];
  });

  const { body: bulkResponse } = await client.bulk({ refresh: true, body });

  if (bulkResponse.errors) {
    console.log("Some errors occurred indexing");
    console.dir(bulkResponse, { depth: 4 });
  } else {
    console.log("Indexed sample data");
  }
}

run().catch(console.error);
