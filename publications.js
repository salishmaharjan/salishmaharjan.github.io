(function () {
  var scriptUrl = document.currentScript ? document.currentScript.src : document.baseURI;
  var publicationsUrl = new URL('data/publications.json', scriptUrl);
  var controls = document.querySelector('.publication-controls');
  var list = document.querySelector('#publication-list');
  if (!controls || !list) return;

  var search = document.querySelector('#publication-search');
  var categorySelect = document.querySelector('#category-filter');
  var yearSelect = document.querySelector('#year-filter');
  var topicButtons = document.querySelector('#topic-buttons');
  var count = document.querySelector('#publication-count');
  var feedback = document.querySelector('#copy-feedback');
  var stats = document.querySelector('#publication-stats');
  var categoryNav = document.querySelector('.category-nav');
  var sectionIds = {
    journal: 'journals',
    preprint: 'preprints',
    book_chapter: 'book-chapters',
    conference: 'conference-publications',
    thesis_report: 'theses-reports'
  };
  var categoryHeadings = {
    journal: 'Journal Publications',
    preprint: 'Preprints',
    book_chapter: 'Book Chapter',
    conference: 'Conference Publications',
    thesis_report: 'Theses & Reports'
  };
  var publications = [];
  var selectedTopics = new Set();
  var topics = [];
  var filtersBound = false;

  function makeElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function appendHighlightedCitation(element, citation) {
    citation.split('S. Maharjan').forEach(function (part, index) {
      if (index) element.appendChild(makeElement('strong', '', 'S. Maharjan'));
      element.appendChild(document.createTextNode(part));
    });
  }

  function matchesFilters(publication) {
    var query = search.value.trim().toLocaleLowerCase();
    var searchable = [
      publication.title,
      publication.authors,
      publication.venue,
      String(publication.year)
    ].join(' ').toLocaleLowerCase();

    return (!query || searchable.indexOf(query) !== -1) &&
      (!categorySelect.value || publication.category === categorySelect.value) &&
      (!yearSelect.value || String(publication.year) === yearSelect.value) &&
      (!selectedTopics.size || selectedTopics.has(publication.topic));
  }

  function renderStats() {
    var metrics = [
      ['journal', 'Journal articles'],
      ['conference', 'Conference papers'],
      ['preprint', 'Preprints']
    ];
    var fragment = document.createDocumentFragment();
    metrics.forEach(function (metric) {
      var value = publications.filter(function (publication) {
        return publication.category === metric[0];
      }).length;
      var item = makeElement('div');
      item.appendChild(makeElement('strong', '', String(value)));
      item.appendChild(makeElement('span', '', metric[1]));
      fragment.appendChild(item);
    });
    var awardItem = makeElement('div');
    awardItem.appendChild(makeElement('strong', '', String(publications.filter(function (publication) {
      return publication.award;
    }).length)));
    awardItem.appendChild(makeElement('span', '', 'Best paper awards'));
    fragment.appendChild(awardItem);
    stats.replaceChildren(fragment);
  }

  function renderTopics() {
    var fragment = document.createDocumentFragment();
    var allButton = makeElement('button', '', 'All topics');
    allButton.type = 'button';
    allButton.setAttribute('aria-pressed', String(selectedTopics.size === 0));
    allButton.addEventListener('click', function () {
      selectedTopics.clear();
      update();
    });
    fragment.appendChild(allButton);

    topics.forEach(function (topic) {
      var button = makeElement('button', '', topic.label);
      button.type = 'button';
      button.setAttribute('data-topic', topic.id);
      button.setAttribute('aria-pressed', String(selectedTopics.has(topic.id)));
      button.addEventListener('click', function () {
        if (selectedTopics.has(topic.id)) selectedTopics.delete(topic.id);
        else selectedTopics.add(topic.id);
        update();
      });
      fragment.appendChild(button);
    });
    topicButtons.replaceChildren(fragment);
  }

  function renderCard(publication) {
    var card = makeElement('article', 'pub-entry publication-card');
    var time = makeElement('time', '', String(publication.year));
    time.dateTime = String(publication.year);
    card.appendChild(time);

    var content = makeElement('div');
    content.appendChild(makeElement('h3', '', publication.title));
    if (publication.award) content.appendChild(makeElement('span', 'award-badge', publication.award));

    var citation = makeElement('p');
    appendHighlightedCitation(citation, publication.citation);
    content.appendChild(citation);

    if (publication.links.length || publication.bibtex) {
      var actions = makeElement('div', 'pub-links publication-actions');
      publication.links.forEach(function (link) {
        var anchor = makeElement('a', '', link.label);
        anchor.href = link.url;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        actions.appendChild(anchor);
      });
      if (publication.bibtex) {
        var copyButton = makeElement('button', 'copy-bibtex', 'Copy BibTeX');
        copyButton.type = 'button';
        copyButton.addEventListener('click', async function () {
          try {
            if (!navigator.clipboard || !navigator.clipboard.writeText) {
              throw new Error('Clipboard access is unavailable in this browser context.');
            }
            await navigator.clipboard.writeText(publication.bibtex);
            feedback.textContent = 'BibTeX copied for “' + publication.title + '”.';
          } catch (error) {
            console.error('Unable to copy publication BibTeX.', error);
            feedback.textContent = 'Could not copy BibTeX. Check browser clipboard permissions and try again.';
          }
        });
        actions.appendChild(copyButton);
      }
      content.appendChild(actions);
    }

    card.appendChild(content);
    return card;
  }

  function update() {
    var visible = publications.filter(matchesFilters);
    var grouped = new Map();
    visible.forEach(function (publication) {
      if (!grouped.has(publication.category)) grouped.set(publication.category, []);
      grouped.get(publication.category).push(publication);
    });

    var fragment = document.createDocumentFragment();
    Object.keys(sectionIds).forEach(function (category) {
      var entries = grouped.get(category);
      if (!entries || !entries.length) return;
      var section = makeElement('section', 'publication-section');
      section.id = sectionIds[category];
      var heading = makeElement('h2', 'pub-group', categoryHeadings[category]);
      heading.id = section.id + '-title';
      section.setAttribute('aria-labelledby', heading.id);
      section.appendChild(heading);
      entries.forEach(function (publication) {
        section.appendChild(renderCard(publication));
      });
      fragment.appendChild(section);
    });

    if (!visible.length) {
      fragment.appendChild(makeElement('p', 'empty-results', 'No publications match these filters.'));
    }
    list.replaceChildren(fragment);
    count.textContent = 'Showing ' + visible.length + ' of ' + publications.length +
      ' publications · ' + visible.filter(function (publication) {
        return publication.award;
      }).length + ' with awards';

    categoryNav.querySelectorAll('a').forEach(function (anchor) {
      anchor.hidden = !list.querySelector(anchor.getAttribute('href'));
    });
    renderTopics();
  }

  function populateFilters() {
    var categories = [];
    var years = [];
    var categoryOption = makeElement('option', '', 'All categories');
    categoryOption.value = '';
    categorySelect.replaceChildren(categoryOption);
    var yearOption = makeElement('option', '', 'All years');
    yearOption.value = '';
    yearSelect.replaceChildren(yearOption);

    publications.forEach(function (publication) {
      if (!categories.some(function (category) { return category.id === publication.category; })) {
        categories.push({ id: publication.category, label: publication.categoryLabel });
      }
      if (years.indexOf(publication.year) === -1) years.push(publication.year);
    });

    categories.forEach(function (category) {
      var option = makeElement('option', '', category.label);
      option.value = category.id;
      categorySelect.appendChild(option);
    });
    years.sort(function (a, b) { return b - a; }).forEach(function (year) {
      var option = makeElement('option', '', String(year));
      option.value = String(year);
      yearSelect.appendChild(option);
    });

    var topicMap = new Map();
    publications.forEach(function (publication) {
      if (!topicMap.has(publication.topic)) {
        topicMap.set(publication.topic, publication.topicLabel);
      }
    });
    topics = Array.from(topicMap, function (topic) {
      return { id: topic[0], label: topic[1] };
    });
  }

  function showLoading() {
    list.hidden = false;
    list.classList.remove('publication-load-error');
    list.removeAttribute('role');
    list.setAttribute('aria-busy', 'true');
    list.replaceChildren(makeElement('p', '', 'Loading publication data...'));
    controls.hidden = true;
    stats.hidden = true;
  }

  function showLoadError(error) {
    console.error('Unable to load publication data.', error);
    var message = makeElement('p', '', 'The publication list could not be loaded.');
    var retry = makeElement('button', 'copy-bibtex', 'Retry loading publications');
    retry.type = 'button';
    retry.addEventListener('click', initialize);
    var scholar = makeElement('a', '', 'View Google Scholar profile');
    scholar.href = 'https://scholar.google.com/citations?user=fk9ndhAAAAAJ&hl=en';
    scholar.target = '_blank';
    scholar.rel = 'noopener noreferrer';
    list.replaceChildren(message, retry, scholar);
    list.hidden = false;
    list.classList.add('publication-load-error');
    list.setAttribute('role', 'alert');
    list.removeAttribute('aria-busy');
  }

  async function initialize() {
    showLoading();
    try {
      var response = await fetch(publicationsUrl);
      if (!response.ok) throw new Error('Request failed with status ' + response.status);
      publications = await response.json();
      if (!Array.isArray(publications)) throw new Error('Publication data must be a JSON array.');
      var invalidCategory = publications.find(function (publication) {
        return !publication || !sectionIds[publication.category];
      });
      if (invalidCategory) throw new Error('Publication data contains an unknown category.');
      populateFilters();
      renderStats();
      if (!filtersBound) {
        search.addEventListener('input', update);
        categorySelect.addEventListener('change', update);
        yearSelect.addEventListener('change', update);
        filtersBound = true;
      }
      controls.hidden = false;
      stats.hidden = false;
      update();
      list.removeAttribute('aria-busy');
    } catch (error) {
      showLoadError(error);
    }
  }

  initialize();
})();
