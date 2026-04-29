async function fetchSecurityNews() {
  const response = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=5");

  if (!response.ok) {
    throw new Error(`External service failed with status ${response.status}`);
  }

  const posts = await response.json();

  return posts.map((post) => ({
    id: post.id,
    title: post.title,
    summary: post.body,
    source: "JSONPlaceholder demo feed"
  }));
}

async function fetchDemoPosts() {
  const response = await fetch("https://dummyjson.com/test");

  if (!response.ok) {
    throw new Error(`External service failed with status ${response.status}`);
  }

  return response.json();
}

module.exports = {
  fetchDemoPosts,
  fetchSecurityNews
};
