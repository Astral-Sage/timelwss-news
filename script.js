let page = 0;
let currentKeyword = "";
let currentStart = "";
let currentEnd = "";
let apiKey = "AjW4F6vNO0xpfug4e1Q6BAYebxueSo6E"; // Your NYT API key

document.getElementById("searchBtn").addEventListener("click", () => {
    page = 0; // reset page when doing a new search
    document.getElementById('results').innerHTML = "";
    searchNews();
});

document.getElementById("loadMoreBtn").addEventListener("click", () => {
    page++; // go to next page
    searchNews();
});

async function searchNews() {
    let keyword = document.getElementById('keyword').value.trim();
    let start = document.getElementById('startDate').value.replace(/-/g, '');
    let end = document.getElementById('endDate').value.replace(/-/g, '');
    let searchIn = document.getElementById('searchIn').value;

    if (page === 0) { // store only when it's a new search
        currentKeyword = keyword;
        currentStart = start;
        currentEnd = end;
    }

    if (!currentKeyword || !currentStart || !currentEnd) {
        alert("⚠ Please fill all fields before searching.");
        return;
    }

    // Build URL based on search mode
    let url = `https://api.nytimes.com/svc/search/v2/articlesearch.json?begin_date=${currentStart}&end_date=${currentEnd}&page=${page}&api-key=${apiKey}`;
    
    if (searchIn === "all") {
        url += `&q=${encodeURIComponent(currentKeyword)}`;
    } else if (searchIn === "headline") {
        url += `&fq=headline:("${encodeURIComponent(currentKeyword)}")`;
    } else if (searchIn === "snippet") {
        url += `&fq=snippet:("${encodeURIComponent(currentKeyword)}")`;
    }

    let loading = document.getElementById('loading');
    let resultsDiv = document.getElementById('results');
    let loadMoreBtn = document.getElementById('loadMoreBtn');

    loading.classList.remove("hidden");
    loadMoreBtn.classList.add("hidden");

    try {
        let res = await fetch(url);
        let data = await res.json();

        loading.classList.add("hidden");

        if (!data.response || data.response.docs.length === 0) {
            if (page === 0) {
                resultsDiv.innerHTML = "<p>No results found.</p>";
            } else {
                resultsDiv.innerHTML += "<p>No more results.</p>";
            }
            return;
        }

        data.response.docs.forEach(article => {
            let title = article.headline.main || "Untitled";
            let snippet = article.snippet || "No description available.";
            let link = article.web_url;
            let date = new Date(article.pub_date).toDateString();

            // Find image or use placeholder
            let imageUrl = "";
            if (article.multimedia && article.multimedia.length > 0) {
                let image = article.multimedia.find(media => media.type === "image");
                if (image) {
                    imageUrl = "https://www.nytimes.com/" + image.url;
                }
            }
            if (!imageUrl) {
                imageUrl = "https://via.placeholder.com/120x80?text=No+Image";
            }

            let articleHTML = `
                <div class="article">
                    <img src="${imageUrl}" alt="${title}" class="thumb">
                    <div class="article-content">
                        <h3>${title}</h3>
                        <p><strong>📅 Published:</strong> ${date}</p>
                        <p>${snippet}</p>
                        <a href="${link}" target="_blank">Read Full Article</a>
                    </div>
                </div>
            `;
            resultsDiv.innerHTML += articleHTML;
        });

        // Show "Load More" if there might be more results
        if (data.response.docs.length === 10) {
            loadMoreBtn.classList.remove("hidden");
        }

    } catch (error) {
        console.error("Error fetching data:", error);
        loading.classList.add("hidden");
        resultsDiv.innerHTML = "<p>❌ Something went wrong while fetching news.</p>";
    }
}
