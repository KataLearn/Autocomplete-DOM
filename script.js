let search = document.querySelector(".autocomplete__search");
let resultSearch = document.querySelector(".resultSearch");
let cards = document.querySelector(".autocomplete__cards");
let ids = new Set();

function debounce(callback, delay) {
  let timer = null;
  return function (...args) {
    const context = this;
    clearTimeout(timer);
    timer = setTimeout(() => {
      callback.apply(context, args);
    }, delay);
  };
}

function createRequest(key) {
  fetch(`https://api.github.com/search/repositories?q=${key}`)
    .then((response) => {
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Resource not found");
        } else if (response.status === 500) {
          throw new Error("Server error");
        } else {
          throw new Error("Network response was not ok");
        }
      }
      return response.json();
    })
    .then((responseJson) => {
      return responseJson.items.slice(0, 5);
    })
    .then((result) => {
      if (result.length == 0) {
        resultSearch.textContent = "No results...";
      }
      for (let el of result) {
        createAutocomplete(el);
      }
    })
    .catch((error) => {
      resultSearch.textContent = `Try again: ${error.message}`;
    });
}

let change = debounce(createRequest, 800);
search.addEventListener("input", function (event) {
  resultSearch.innerHTML = "";
  if (search.value == " " || search.value == "") return;
  if (event.inputType == "deleteContentBackward") {
    return;
  }
  change(event.target.value);
});

function createAutocomplete(value) {
  let item = document.createElement("li");
  item.classList.add("resultSearch__item");
  item.textContent = value.name.charAt(0).toUpperCase() + value.name.slice(1);
  resultSearch.append(item);

  item.addEventListener("click", function (e) {
    if (ids.has(value.id)) {
      search.value = "";
      resultSearch.innerHTML = "";
      let hasItem = cards.querySelector(`#${CSS.escape(value.id)}`);
      if (hasItem) {
        cards.prepend(hasItem);
      }
      return;
    } else {
      ids.add(value.id);
      let card = document.createElement("div");
      card.classList.add("choice-card");
      card.setAttribute("id", value.id);
      cards.prepend(card);
      let name = document.createElement("p");
      name.classList.add("choice-card__name");
      name.textContent = `Name: ${value.name}`;
      card.append(name);
      let owner = document.createElement("p");
      owner.classList.add("choice-card__owner");
      owner.textContent = ` Owner: ${value.owner.login}`;
      card.append(owner);
      let stars = document.createElement("p");
      stars.classList.add("choice-card__owner__stars");
      stars.textContent = `Stars: ${value.stargazers_count}`;
      card.append(stars);
      let close = document.createElement("div");
      close.classList.add("choice-card__owner__close");
      close.classList.add("close");
      card.append(close);
      let line = document.createElement("span");
      line.classList.add("close__line");
      close.append(line);
      let line2 = document.createElement("span");
      line2.classList.add("close__line");
      close.append(line2);
      search.value = "";
      resultSearch.innerHTML = "";

      close.addEventListener("click", function () {
        card.remove();
      });
    }
  });
}
