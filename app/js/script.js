// script.js: form validation, loading and saving resources through api.php, search and filters

//get HTML input box elements, they will be used
const form = document.getElementById("resourceForm");
const titleBox = document.getElementById("title");
const urlBox = document.getElementById("url");
const categoryBox = document.getElementById("category");
const descriptionBox = document.getElementById("description");
const formAlert = document.getElementById("formAlert");
const submitButton = document.querySelector('#resourceForm button[type="submit"]');
const resourceList = document.getElementById("resourceList");
const searchBox = document.getElementById("search");
const resultCount = document.getElementById("resultCount");
const filterButtons = document.querySelectorAll("#categoryFilters button");

//API address for PHP
const resourceApi = "api.php";
//create resources array and set default category to "All"
let resources = [];
let selectedCategory = "All";

//shows success or error messages
function showMessage(message, isError) {
    formAlert.textContent = message;
    formAlert.classList.remove("d-none", "alert-success", "alert-danger", "alert-info");
    if (isError) {
        formAlert.classList.add("alert-danger");
    } else {
        formAlert.classList.add("alert-success");
    }
}
//marks status of your input whether valid
function markInvalid(field, invalid) {
    if (invalid) {
        field.classList.add("is-invalid");
        field.setAttribute("aria-invalid", "true");
    } else {
        field.classList.remove("is-invalid");
        field.setAttribute("aria-invalid", "false");
    }
}
//checks whether URL is valid
function validateUrl(url) {
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
        return false;
    }
    try {
        new URL(url);
        return true;
    } catch (error) {
        return false;
    }
}
//if all 4 inputs are valid, allow submission, otherwise, not
function validateForm(resource) {
    const invalidTitle = resource.title.length < 3 || resource.title.length > 100;
    const invalidUrl = !validateUrl(resource.url);
    const invalidCategory = resource.category === "";
    const invalidDescription = resource.description.length > 300;

    markInvalid(titleBox, invalidTitle);
    markInvalid(urlBox, invalidUrl);
    markInvalid(categoryBox, invalidCategory);
    markInvalid(descriptionBox, invalidDescription);

    if (invalidTitle || invalidUrl || invalidCategory || invalidDescription) {
        showMessage("Check the title, URL, category and description (maximum 300 characters).", true);
        return false;
    }
    return true;
}

//connects with css content to show different colors for different categories
const categoryClasses = {
    "HTML": "tag-html", "CSS": "tag-css", "JavaScript": "tag-javascript",
    "PHP": "tag-php", "Git & GitHub": "tag-git", "Accessibility": "tag-accessibility",
    "Design": "tag-design", "Other": "tag-other"
};
//creates a card for basic construction of resource card
function createResourceCard(resource) {
    const column = document.createElement("div");
    column.classList.add("col");
    const card = document.createElement("article");
    card.classList.add("card", "h-100", "resource-card");
    const body = document.createElement("div");
    body.classList.add("card-body");
//creates a badge for the category of the resource
    const badge = document.createElement("span");
    badge.classList.add("badge", categoryClasses[resource.category]);
    badge.textContent = resource.category;
//creates a heading for the title of the resource
    const heading = document.createElement("h3");
    heading.classList.add("h5", "card-title", "mt-2");
//make HTTP and HTTPS URLs clickable
    if (validateUrl(resource.url)) {
        const link = document.createElement("a");
        link.href = resource.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.classList.add("stretched-link");
        link.textContent = resource.title;
        //hidden text so screen reader users know the link opens a new tab
        const newTab = document.createElement("span");
        newTab.classList.add("visually-hidden");
        newTab.textContent = " (opens in a new tab)";
        link.appendChild(newTab);
        heading.appendChild(link);
    } else {
        heading.textContent = resource.title;
    }
//create 2 paragraphs for the URL and description of the resource
    const address = document.createElement("p");
    address.classList.add("small", "text-body-secondary", "mb-1");
    address.textContent = resource.url;
    const description = document.createElement("p");
    description.classList.add("card-text");
    description.textContent = resource.description;
//arrange them in order and append to the card
    body.appendChild(badge);
    body.appendChild(heading);
    body.appendChild(address);
    body.appendChild(description);
    card.appendChild(body);
    column.appendChild(card);
    return column;
}
//clear, create, add, show the number of resources found
function renderResources(items) {
    resourceList.innerHTML = "";
    for (let i = 0; i < items.length; i++) {
        resourceList.appendChild(createResourceCard(items[i]));
    }
    resultCount.textContent = items.length + (items.length === 1 ? " resource found" : " resources found");
}

//filter resources based on the selected category and search keyword
function filterResources() {
    const keyword = searchBox.value.trim().toLowerCase();
    const filtered = [];
    for (let i = 0; i < resources.length; i++) {
        const item = resources[i];
        if ((selectedCategory === "All" || item.category === selectedCategory) &&
            (item.title + " " + item.description + " " + item.category).toLowerCase().includes(keyword)) {
            filtered.push(item);
        }
    }
    renderResources(filtered);
}
//selected and unselected buttons are shown in different colors
function updateFilterButtons() {
    for (let i = 0; i < filterButtons.length; i++) {
        const button = filterButtons[i];
        if (button.textContent.trim() === selectedCategory) {
            button.classList.remove("btn-outline-primary");
            button.classList.add("btn-primary");
            button.setAttribute("aria-pressed", "true");
        } else {
            button.classList.remove("btn-primary");
            button.classList.add("btn-outline-primary");
            button.setAttribute("aria-pressed", "false");
        }
    }
}
//every time the user types in the search box, filter the resources based on the input
searchBox.addEventListener("input", function () {
    filterResources();
});
//every time the user clicks on a category button, filter the resources based on the selected category
for (let i = 0; i < filterButtons.length; i++) {
    const button = filterButtons[i];
    button.addEventListener("click", function () {
        selectedCategory = button.textContent.trim();
        updateFilterButtons();
        filterResources();
    });
}

//ban submission button, clear resource list, show loading message
async function loadResources() {
    submitButton.disabled = true;
    resourceList.innerHTML = "";
    resultCount.textContent = "Loading resources...";
//check whether the HTTP response is OK
    try {
        const response = await fetch(resourceApi);
        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }
////parse JSON and check whether the request was successful
        const data = await response.json();
        if (data.success !== true) {
            throw new Error("Unable to load resources");
        }
//if successful, store the resources in the array and filter them and enable the submission button
        resources = data.resources;
        filterResources();
        submitButton.disabled = false;
//if unsuccessful, clear the resource list,show red error message
//keep the submission button disabled, show error message and log the error to the console
    } catch (error) {
        resourceList.innerHTML = "";
        resultCount.textContent = "Unable to load resources.";
        showMessage("Unable to load resources. Please refresh the page.", true);
        console.error(error);
    }
}

//save the resource before submitting
async function saveResource(resource) {
    submitButton.disabled = true;
    submitButton.textContent = "Saving...";
    formAlert.classList.add("d-none");
//send a POST request to the API with the resource data in JSON format
    try {
        const response = await fetch(resourceApi, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resource)
        });
//read PHP's JSON answer; if PHP rejected the resource, show PHP's own error message
        const data = await response.json();
        if (!response.ok || data.success !== true) {
            showMessage(data.error || "Unable to save resource.", true);
            return;
        }
//if successful, add the resource to the array, clear the search box
//reset the category filter, show success message
        resources.push(data.resource);
        searchBox.value = "";
        selectedCategory = "All";
        updateFilterButtons();
        filterResources();
        form.reset();
        showMessage("Resource saved successfully.", false);
//if unsuccessful, show red error message and log the error to the console
    } catch (error) {
        showMessage("Unable to confirm save. Refresh before retrying.", true);
        console.error(error);
//finally, enable the submission button and reset its text
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Add resource";
    }
}

//listen for the submission of the form, prevent the default submission behavior
form.addEventListener("submit", function (e) {
    e.preventDefault();
//read input values and combine them into a JS object
    const resource = {
        title: titleBox.value.trim(),
        url: urlBox.value.trim(),
        category: categoryBox.value,
        description: descriptionBox.value.trim()
    };
//call the validateForm function to check whether the input values are valid
//if not, stop the submission
    if (!validateForm(resource)) {
        return;
    }
//check whether the resource already exists in the resources array
//if it does, show an error message and stop the submission
    for (let i = 0; i < resources.length; i++) {
        if (resources[i].url === resource.url) {
            showMessage("This resource already exists.", true);
            return;
        }
    }
//if the resource is valid and does not already exist
//call the saveResource function and save to PHP
    saveResource(resource);
});
//get the resources from PHP when the page loads
loadResources();
