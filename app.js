const grid = document.querySelector(".destination-grid");
const count = document.querySelector(".destination-count");
const form = document.querySelector(".destination-form");
const nameInput = form.elements.namedItem("name");
const descriptionInput = form.elements.namedItem("description");
const latitudeInput = form.elements.namedItem("latitude");
const longitudeInput = form.elements.namedItem("longitude");
const submitButton = form.querySelector(".button-primary");
const submitLabel = submitButton.querySelector(".button-label");
const addIcon = submitButton.querySelector(".add-icon");
const heading = document.querySelector("#add-destination-heading");
const message = document.querySelector("#destination-message");
const homeSections = [
  document.querySelector(".hero"),
  document.querySelector("#destination-list-section"),
  document.querySelector("#add-destination-section"),
];
const detailSection = document.querySelector(".destination-detail");
const detailBackButton = detailSection.querySelector(".detail-back");
const detailImage = detailSection.querySelector(".detail-image");
const detailHeading = detailSection.querySelector("#destination-detail-heading");
const detailDescription = detailSection.querySelector(".detail-description");
const detailLatitude = detailSection.querySelector(".detail-latitude");
const detailLongitude = detailSection.querySelector(".detail-longitude");

const supabaseClient =
  window.supabase && window.supabaseConfig
    ? window.supabase.createClient(
        window.supabaseConfig.url,
        window.supabaseConfig.publishableKey,
      )
    : null;

let editingId = null;
let currentDetailId = null;
let destinations = [];

function showMessage(text, isError = false) {
  message.textContent = text;
  message.hidden = !text;
  message.classList.toggle("is-error", isError);
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function resetEditor() {
  editingId = null;
  form.reset();
  heading.textContent = "새로운 여행지 추가";
  submitLabel.textContent = "추가";
  addIcon.hidden = false;
}

function createButton(label, action, className = "button") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.dataset.action = action;
  button.textContent = label;
  return button;
}

function renderDestinations() {
  const cards = destinations.map((destination) => {
    const card = document.createElement("article");
    card.className = "destination-card";
    card.dataset.id = destination.id;

    const imageFrame = document.createElement("div");
    imageFrame.className = "destination-image-frame";
    const image = document.createElement("img");
    image.className = "destination-image";
    image.src = "assets/seattle-hero.jpg";
    image.alt = "시애틀 풍경";
    image.loading = "lazy";
    imageFrame.append(image);

    const copy = document.createElement("div");
    copy.className = "destination-copy";
    const title = document.createElement("h3");
    const titleLink = document.createElement("a");
    titleLink.className = "destination-title-link";
    titleLink.href = "#destination-detail";
    titleLink.textContent = destination.name;
    title.append(titleLink);
    const description = document.createElement("p");
    description.textContent = destination.description || "";
    copy.append(title, description);

    const actions = document.createElement("div");
    actions.className = "card-actions";
    actions.append(
      createButton("수정", "edit"),
      createButton("삭제", "delete", "button button-danger"),
    );

    card.append(imageFrame, copy, actions);
    return card;
  });

  grid.replaceChildren(...cards);
  count.textContent = `총 ${destinations.length}곳`;
}

async function loadDestinations() {
  const { data, error } = await supabaseClient
    .from("places")
    .select("id, name, description, latitude, longitude, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  destinations = data;
  renderDestinations();
}

function formatCoordinate(value) {
  return value === null || value === undefined
    ? "등록되지 않았어요."
    : String(value);
}

function showDetails(id) {
  const destination = destinations.find((item) => item.id === id);
  if (!destination) {
    return;
  }

  currentDetailId = id;
  detailImage.src = "assets/seattle-hero.jpg";
  detailImage.alt = "시애틀 풍경";
  detailHeading.textContent = destination.name;
  detailDescription.textContent =
    destination.description || "등록된 설명이 없어요.";
  detailLatitude.textContent = formatCoordinate(destination.latitude);
  detailLongitude.textContent = formatCoordinate(destination.longitude);

  homeSections.forEach((section) => {
    section.hidden = true;
  });
  detailSection.hidden = false;
  window.scrollTo(0, 0);
  detailBackButton.focus();
}

function showList() {
  detailSection.hidden = true;
  homeSections.forEach((section) => {
    section.hidden = false;
  });
  window.scrollTo(0, 0);

  const titleLink = grid.querySelector(
    `.destination-card[data-id="${currentDetailId}"] .destination-title-link`,
  );
  if (titleLink) {
    titleLink.focus();
  }
  currentDetailId = null;
}

function readCoordinate(input, min, max, label) {
  if (!input.value.trim()) {
    return null;
  }

  const value = Number(input.value);
  if (!Number.isFinite(value) || value < min || value > max) {
    showMessage(`${label}는 ${min}부터 ${max} 사이로 입력해 주세요.`, true);
    input.focus();
    return undefined;
  }

  return value;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!supabaseClient) {
    showMessage("Supabase 연결 설정을 확인해 주세요.", true);
    return;
  }

  const name = nameInput.value.trim();
  if (!name) {
    showMessage("이름을 입력해 주세요.", true);
    nameInput.focus();
    return;
  }

  const latitude = readCoordinate(latitudeInput, -90, 90, "위도");
  if (latitude === undefined) {
    return;
  }

  const longitude = readCoordinate(longitudeInput, -180, 180, "경도");
  if (longitude === undefined) {
    return;
  }

  const place = {
    name,
    description: descriptionInput.value.trim() || null,
    latitude,
    longitude,
  };

  submitButton.disabled = true;
  try {
    const result =
      editingId === null
        ? await supabaseClient
            .from("places")
            .insert(place)
            .select("id, name, description, latitude, longitude, created_at")
            .single()
        : await supabaseClient
            .from("places")
            .update(place)
            .eq("id", editingId)
            .select("id, name, description, latitude, longitude, created_at")
            .single();

    if (result.error) {
      throw result.error;
    }

    if (editingId === null) {
      destinations = [result.data, ...destinations];
      showMessage("여행지를 추가했어요.");
    } else {
      destinations = destinations.map((destination) =>
        destination.id === editingId ? result.data : destination,
      );
      showMessage("여행지 정보를 수정했어요.");
    }

    renderDestinations();
    resetEditor();
  } catch (error) {
    showMessage(`저장하지 못했어요: ${getErrorMessage(error)}`, true);
  } finally {
    submitButton.disabled = false;
  }
});

grid.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (button) {
    const card = button.closest(".destination-card");
    const id = card.dataset.id;
    const destination = destinations.find((item) => item.id === id);

    if (!destination) {
      showMessage("여행지를 찾을 수 없어요.", true);
      return;
    }

    if (button.dataset.action === "edit") {
      if (editingId === id) {
        resetEditor();
        showMessage("수정을 취소했어요.");
        return;
      }

      editingId = id;
      nameInput.value = destination.name;
      descriptionInput.value = destination.description || "";
      latitudeInput.value = destination.latitude ?? "";
      longitudeInput.value = destination.longitude ?? "";
      heading.textContent = "여행지 수정";
      submitLabel.textContent = "수정 완료";
      addIcon.hidden = true;
      showMessage("이름과 정보를 수정한 뒤 저장해 주세요.");
      nameInput.focus();
      return;
    }

    button.disabled = true;
    try {
      const { error } = await supabaseClient
        .from("places")
        .delete()
        .eq("id", id)
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      destinations = destinations.filter((item) => item.id !== id);
      if (editingId === id) {
        resetEditor();
      }
      renderDestinations();
      showMessage("여행지를 삭제했어요.");
    } catch (error) {
      showMessage(`삭제하지 못했어요: ${getErrorMessage(error)}`, true);
    } finally {
      button.disabled = false;
    }
    return;
  }

  const card = event.target.closest(".destination-card");
  if (card) {
    event.preventDefault();
    showDetails(card.dataset.id);
  }
});

detailBackButton.addEventListener("click", showList);

form.addEventListener("input", () => {
  showMessage("");
});

if (!supabaseClient) {
  showMessage("Supabase 설정을 불러오지 못했어요.", true);
} else {
  loadDestinations().catch((error) => {
    showMessage(`여행지를 불러오지 못했어요: ${getErrorMessage(error)}`, true);
  });
}
