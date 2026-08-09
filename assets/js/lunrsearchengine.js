---
layout: null
sitemap: false
---

{% assign counter = 0 %}
var documents = [];

{% for page in site.pages %}
{% unless page.url contains '.xml' or page.url contains 'assets' or page.url contains 'category' or page.url contains 'tag' %}
documents.push({
    "id": {{ counter }},
    "url": {{ page.url | absolute_url | jsonify }},
    "title": {{ page.title | default: site.title | jsonify }},
    "body": {{ page.content | markdownify | replace: '.', '. ' | replace: '</h2>', ': ' | replace: '</h3>', ': ' | replace: '</h4>', ': ' | replace: '</p>', ' ' | strip_html | strip_newlines | replace: '  ', ' ' | jsonify }}
});
{% assign counter = counter | plus: 1 %}
{% endunless %}
{% endfor %}

{% for page in site.posts %}
documents.push({
    "id": {{ counter }},
    "url": {{ page.url | absolute_url | jsonify }},
    "title": {{ page.title | jsonify }},
    "body": {{ page.date | date: "%Y/%m/%d" | append: ' - ' | append: page.content | markdownify | replace: '.', '. ' | replace: '</h2>', ': ' | replace: '</h3>', ': ' | replace: '</h4>', ': ' | replace: '</p>', ' ' | strip_html | strip_newlines | replace: '  ', ' ' | jsonify }}
});
{% assign counter = counter | plus: 1 %}
{% endfor %}

var idx = lunr(function () {
    this.ref('id');
    this.field('title');
    this.field('body');

    documents.forEach(function (doc) {
        this.add(doc);
    }, this);
});

function searchDocuments(term) {
    var normalizedTerm = term.trim().toLowerCase();
    var matchingIds = [];

    if (!normalizedTerm) {
        return [];
    }

    try {
        idx.search(term).forEach(function (result) {
            matchingIds.push(Number(result.ref));
        });
    } catch (error) {
        // Lunr treats some punctuation as query syntax. Substring matching below
        // still gives the user useful results for those queries.
    }

    // Lunr's default tokenizer is word-oriented. This fallback also supports
    // Chinese queries and partial matches without requiring another dependency.
    documents.forEach(function (doc) {
        var matchesText = doc.title.toLowerCase().includes(normalizedTerm) ||
            doc.body.toLowerCase().includes(normalizedTerm);

        if (matchesText && matchingIds.indexOf(doc.id) === -1) {
            matchingIds.push(doc.id);
        }
    });

    return matchingIds.slice(0, 20).map(function (id) {
        return documents[id];
    });
}

function appendSearchResult(list, doc) {
    var item = document.createElement('li');
    item.className = 'lunrsearchresult';

    var link = document.createElement('a');
    link.href = doc.url;

    var title = document.createElement('span');
    title.className = 'title';
    title.textContent = doc.title;

    var details = document.createElement('small');
    var body = document.createElement('span');
    body.className = 'body';
    body.textContent = doc.body.substring(0, 160) + '...';

    var url = document.createElement('span');
    url.className = 'url';
    url.textContent = doc.url;

    details.appendChild(body);
    details.appendChild(document.createElement('br'));
    details.appendChild(url);
    link.appendChild(title);
    link.appendChild(document.createElement('br'));
    link.appendChild(details);
    item.appendChild(link);
    list.appendChild(item);
}

function closeSearchResults() {
    var resultsContainer = document.getElementById('lunrsearchresults');
    resultsContainer.hidden = true;
    document.body.classList.remove('modal-open');
}

function lunr_search(term) {
    var resultsContainer = document.getElementById('lunrsearchresults');
    var results = searchDocuments(term);

    resultsContainer.innerHTML = [
        '<div id="resultsmodal" class="modal fade show d-block" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="search-results-title">',
        '  <div class="modal-dialog shadow-lg" role="document">',
        '    <div class="modal-content">',
        '      <div class="modal-header">',
        '        <h5 class="modal-title" id="search-results-title"></h5>',
        '        <button type="button" class="close" data-search-close aria-label="Close">&times;</button>',
        '      </div>',
        '      <div class="modal-body"><ul class="mb-0"></ul></div>',
        '      <div class="modal-footer"><button type="button" class="btn btn-danger btn-sm" data-search-close>Close</button></div>',
        '    </div>',
        '  </div>',
        '</div>'
    ].join('');

    resultsContainer.querySelector('#search-results-title').textContent =
        'Search results for "' + term.trim() + '"';

    var list = resultsContainer.querySelector('ul');

    if (results.length > 0) {
        results.forEach(function (doc) {
            appendSearchResult(list, doc);
        });
    } else {
        var noResults = document.createElement('li');
        noResults.className = 'lunrsearchresult';
        noResults.textContent = 'No results found. Try a different search.';
        list.appendChild(noResults);
    }

    resultsContainer.hidden = false;
    document.body.classList.add('modal-open');
    resultsContainer.querySelector('[data-search-close]').focus();
    return false;
}

document.getElementById('lunrsearchresults').addEventListener('click', function (event) {
    if (event.target.closest('[data-search-close]')) {
        closeSearchResults();
    }
});

document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        closeSearchResults();
    }
});
