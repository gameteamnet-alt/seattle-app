const grid = document.querySelector(".destination-grid");
const count = document.querySelector(".destination-count");
const form = document.querySelector(".destination-form");
const nameInput = form.elements.namedItem("name");
const descriptionInput = form.elements.namedItem("description");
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
const detailBestTime = detailSection.querySelector(".detail-best-time");
const detailCaution = detailSection.querySelector(".detail-caution");

const initialDetails = [
  {
    longDescription:
      "파이크 플레이스 마켓은 신선한 해산물과 계절 꽃, 지역 상점이 모여 있는 시애틀의 대표적인 시장이에요. 시장 골목을 천천히 둘러보고 주변의 바다 풍경도 함께 즐겨 보세요.",
    bestTime: "비교적 여유롭게 둘러보고 싶다면 평일 오전에 방문해 보세요.",
    caution: "주말과 점심 무렵에는 붐빌 수 있으니 소지품을 잘 챙겨 주세요.",
  },
  {
    longDescription:
      "디스커버리 파크에서는 숲길과 넓은 초원, 퓨젯 사운드 해안 풍경을 함께 만날 수 있어요. 여유를 두고 걸으며 자연 속 산책을 즐기기 좋은 곳입니다.",
    bestTime: "날씨가 맑은 오전이나 늦은 오후에 산책하기 좋아요.",
    caution: "걷는 거리가 길 수 있으니 편한 신발을 신고 날씨 변화에 대비해 주세요.",
  },
  {
    longDescription:
      "케리 파크는 시애틀 도심과 스페이스 니들, 멀리 레이니어 산까지 바라볼 수 있는 언덕 위 전망대예요. 도시 풍경을 한눈에 담고 싶을 때 들러 보세요.",
    bestTime: "해 질 무렵, 시야가 맑은 날에 방문하면 전망을 즐기기 좋아요.",
    caution: "전망대 주변이 붐빌 수 있으니 보행자와 주변 주택을 배려해 주세요.",
  },
  {
    longDescription:
      "가스 웍스 파크는 유니언 호수와 시애틀 도심을 바라보며 쉬어 갈 수 있는 공원이에요. 잔디 언덕에 앉아 호수의 풍경을 천천히 감상해 보세요.",
    bestTime: "날씨가 좋은 낮 시간에 호수와 공원 풍경을 즐겨 보세요.",
    caution: "잔디 언덕과 호숫가 주변에서는 발밑과 주변 안내 표지를 살펴 주세요.",
  },
  {
    longDescription:
      "베인브리지 아일랜드는 페리를 타고 바다를 건너 만나는 섬마을이에요. 이동 자체의 풍경을 즐기고, 섬의 상점과 산책로를 여유롭게 둘러보세요.",
    bestTime: "페리 운항 시간표를 확인해 당일 일정에 맞춰 방문해 보세요.",
    caution: "페리 운항 시간과 날씨가 달라질 수 있으니 출발 전에 최신 안내를 확인해 주세요.",
  },
  {
    longDescription:
      "올림픽 조각 공원은 엘리엇 베이 해안 산책로를 따라 야외 조각 작품과 바다를 함께 만날 수 있는 공원이에요. 산책하며 작품을 천천히 감상해 보세요.",
    bestTime: "날씨가 맑고 바람이 덜한 낮 시간에 산책하기 좋아요.",
    caution: "해안은 바람이 강할 수 있으니 겉옷을 챙기고 작품 주변 안내를 따라 주세요.",
  },
];

let nextId = 0;
let editingId = null;
let currentDetailId = null;
let destinations = Array.from(grid.querySelectorAll(".destination-card")).map(
  (card, index) => {
    const image = card.querySelector(".destination-image");

    return {
      id: nextId++,
      name: card.querySelector("h3").textContent.trim(),
      description: card.querySelector(".destination-copy p").textContent.trim(),
      image: image.getAttribute("src"),
      imageAlt: image.getAttribute("alt"),
      ...initialDetails[index],
    };
  },
);

function showMessage(text, isError = false) {
  message.textContent = text;
  message.hidden = !text;
  message.classList.toggle("is-error", isError);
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
    card.dataset.id = String(destination.id);

    const imageFrame = document.createElement("div");
    imageFrame.className = "destination-image-frame";
    const image = document.createElement("img");
    image.className = "destination-image";
    image.src = destination.image || "assets/seattle-hero.jpg";
    image.alt = destination.imageAlt || "";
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
    description.textContent = destination.description;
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

function showDetails(id) {
  const destination = destinations.find((item) => item.id === id);
  if (!destination) {
    return;
  }

  currentDetailId = id;
  detailImage.src = destination.image || "assets/seattle-hero.jpg";
  detailImage.alt = destination.imageAlt || "";
  detailHeading.textContent = destination.name;
  detailDescription.textContent =
    destination.longDescription || destination.description;
  detailBestTime.textContent =
    destination.bestTime || "방문 전 날씨와 운영 시간을 확인해 주세요.";
  detailCaution.textContent =
    destination.caution || "현지 안내를 확인하고 주변 환경을 배려해 주세요.";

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

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  if (!name) {
    showMessage("이름을 입력해 주세요.", true);
    nameInput.focus();
    return;
  }

  const description = descriptionInput.value.trim();
  if (editingId === null) {
    destinations.push({
      id: nextId++,
      name,
      description,
      image: "assets/seattle-hero.jpg",
      imageAlt: "",
      longDescription:
        description ||
        `${name}의 매력을 천천히 둘러보며 시애틀의 분위기를 느껴 보세요.`,
      bestTime: "방문 전 날씨와 운영 시간을 확인해 보세요.",
      caution: "현지 안내를 따르고 주변 환경을 배려해 주세요.",
    });
    renderDestinations();
    resetEditor();
    showMessage("여행지를 추가했어요.");
    return;
  }

  const destination = destinations.find((item) => item.id === editingId);
  if (!destination) {
    resetEditor();
    showMessage("수정할 여행지를 찾을 수 없어요.", true);
    return;
  }

  destination.name = name;
  destination.description = description;
  renderDestinations();
  resetEditor();
  showMessage("여행지 정보를 수정했어요.");
});

grid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (button) {
    const card = button.closest(".destination-card");
    const id = Number(card.dataset.id);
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
      descriptionInput.value = destination.description;
      heading.textContent = "여행지 수정";
      submitLabel.textContent = "수정 완료";
      addIcon.hidden = true;
      showMessage("이름과 소개를 수정한 뒤 저장해 주세요.");
      nameInput.focus();
      return;
    }

    destinations = destinations.filter((item) => item.id !== id);
    if (editingId === id) {
      resetEditor();
    }
    renderDestinations();
    showMessage("여행지를 삭제했어요.");
    return;
  }

  const card = event.target.closest(".destination-card");
  if (card) {
    event.preventDefault();
    showDetails(Number(card.dataset.id));
  }
});

detailBackButton.addEventListener("click", showList);

form.addEventListener("input", () => {
  showMessage("");
});

renderDestinations();
