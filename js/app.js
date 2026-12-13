const listingGrid = document.getElementById("listing-grid");
const seedCards = [...listingGrid.querySelectorAll(".property-card")];
const emptyState = document.getElementById("empty-state");
const heartIcon = seedCards[0].querySelector(".heart svg").cloneNode(true);
const seedListings = seedCards.map((card, index) => {
  const image = card.querySelector(".property-image").style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1] || "";
  const measurements = card.querySelector(".beds").textContent.match(/(\d+)\s*BHK\s*·\s*(\d+)\s*bath\s*·\s*([\d,]+)\s*sq\.ft\./i);
  return {
    id: `sample-${index + 1}`,
    title: card.querySelector(".property-name").textContent,
    listing: card.dataset.listing,
    price: Number(card.dataset.price),
    beds: Number(card.dataset.beds),
    baths: Number(measurements?.[2] || 2),
    area: Number((measurements?.[3] || "1000").replaceAll(",", "")),
    address: card.querySelector(".address").textContent,
    badge: card.dataset.badge,
    image,
    description: "A thoughtfully planned low-rise builder floor for comfortable everyday living.",
    amenities: ["Community park", "Temple", "Parking"],
    search: card.dataset.search
  };
});
let listingRecords;
let cards = [];
      const searchInput = document.getElementById("search-input");
      const resultCount = document.getElementById("result-count");
      const toast = document.getElementById("toast");
      const filterChip = document.getElementById("filter-chip");
      const filterChipText = document.getElementById("filter-chip-text");
      const sortSelect = document.querySelector(".sort-select");
      let activeFilter = null;
      let toastTimer;
      const heroSlides = [
        {
          eyebrow: "Low-rise living, thoughtfully planned",
          title: "Independent floors.\nA place of your own.",
          copy: "Explore well-planned builder floors with a community park and temple close to home.",
          note: "Low-rise builder floors",
          image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2000&q=85"
        },
        {
          eyebrow: "Space to grow, room to breathe",
          title: "A park outside.\nPeace inside.",
          copy: "Find a home in a close-knit community with open green space and a temple.",
          note: "Park and temple amenities",
          image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2000&q=85"
        },
        {
          eyebrow: "Your next chapter starts here",
          title: "Low-rise homes.\nThoughtful living.",
          copy: "Browse new builder-floor listings and upcoming projects made for everyday life.",
          note: "Explore new listings",
          image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=2000&q=85"
        }
      ];
      const hero = document.querySelector(".hero");
      const heroDots = document.getElementById("hero-dots");
      const isAdminRoute = new URLSearchParams(window.location.search).get("admin") === "1";
      let activeSlide = 0;
      let heroTimer;

      if (isAdminRoute) {
        document.body.classList.add("admin-route-mode");
        document.getElementById("admin-backdrop").hidden = false;
      }

      function showSlide(index) {
        activeSlide = (index + heroSlides.length) % heroSlides.length;
        const slide = heroSlides[activeSlide];
        hero.style.backgroundImage = `url("${slide.image}")`;
        document.getElementById("hero-eyebrow").textContent = slide.eyebrow;
        document.getElementById("hero-title").textContent = slide.title;
        document.getElementById("hero-copy").textContent = slide.copy;
        document.getElementById("hero-note").textContent = slide.note;
        document.getElementById("slide-count").textContent = `0${activeSlide + 1} / 0${heroSlides.length}`;
        [...heroDots.children].forEach((dot, dotIndex) => {
          const isActive = dotIndex === activeSlide;
          dot.classList.toggle("active", isActive);
          dot.setAttribute("aria-current", isActive ? "true" : "false");
        });
      }

      heroSlides.forEach((slide, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "hero-dot";
        dot.setAttribute("aria-label", `Show banner ${index + 1}: ${slide.eyebrow}`);
        dot.addEventListener("click", () => showSlide(index));
        heroDots.appendChild(dot);
      });
      document.getElementById("hero-prev").addEventListener("click", () => showSlide(activeSlide - 1));
      document.getElementById("hero-next").addEventListener("click", () => showSlide(activeSlide + 1));
      showSlide(0);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        heroTimer = setInterval(() => showSlide(activeSlide + 1), 6500);
        hero.addEventListener("mouseenter", () => clearInterval(heroTimer));
        hero.addEventListener("mouseleave", () => {
          clearInterval(heroTimer);
          heroTimer = setInterval(() => showSlide(activeSlide + 1), 6500);
        });
      }

      function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
      }

      function loadStoredListings() {
        try {
          const stored = localStorage.getItem("siddharth-infratech-listings");
          if (!stored) return null;
          const parsed = JSON.parse(stored);
          if (!Array.isArray(parsed) || parsed.some(item => !item || typeof item.id !== "string" || typeof item.title !== "string" || !Number.isFinite(Number(item.price)))) {
            throw new Error("Saved listing data has an unexpected format.");
          }
          return parsed;
        } catch (error) {
          showToast(`Could not load saved listings: ${error.message}`);
          return null;
        }
      }

      const storedListings = loadStoredListings();
      if (!storedListings) {
        listingRecords = seedListings;
      } else {
        const previousSamplePrices = new Map([
          ["sample-1", 7200000],
          ["sample-2", 9600000],
          ["sample-3", 32000],
          ["sample-4", 14800000],
          ["sample-5", 5200000],
          ["sample-6", 38000]
        ]);
        const currentSamples = new Map(seedListings.map(listing => [listing.id, listing]));
        listingRecords = storedListings.map(listing => {
          const sample = currentSamples.get(listing.id);
          if (!sample || Number(listing.price) !== previousSamplePrices.get(listing.id)) return listing;
          return { ...listing, price: sample.price, listing: sample.listing, badge: sample.badge, search: sample.search };
        });
      }

      function validPhotoUrl(value) {
        try {
          const url = new URL(value);
          return url.protocol === "https:" || url.protocol === "http:";
        } catch {
          return false;
        }
      }

      function formatPrice(listing) {
        const price = Number(listing.price);
        if (listing.listing === "rent") return `₹${price.toLocaleString("en-IN")} / month`;
        if (price >= 10000000) return `₹${(price / 10000000).toFixed(2).replace(/\.?0+$/, "")} Cr`;
        if (price >= 100000) return `₹${(price / 100000).toFixed(2).replace(/\.?0+$/, "")} L`;
        return `₹${price.toLocaleString("en-IN")}`;
      }

      function createListingCard(listing) {
        const card = document.createElement("article");
        card.className = "property-card";
        card.dataset.id = listing.id;
        card.dataset.price = String(listing.price);
        card.dataset.listing = listing.listing;
        card.dataset.beds = String(listing.beds);
        card.dataset.type = "builder-floor";
        card.dataset.search = `${listing.search || ""} ${listing.title} ${listing.address} ${listing.description} ${(listing.amenities || []).join(" ")}`.toLowerCase();

        const image = document.createElement("div");
        image.className = "property-image";
        if (validPhotoUrl(listing.image)) {
          const photo = document.createElement("img");
          photo.src = listing.image;
          photo.alt = `${listing.title} builder floor`;
          photo.loading = "lazy";
          image.appendChild(photo);
        }
        const badge = document.createElement("span");
        badge.className = "tag";
        badge.textContent = listing.badge || "NEW LISTING";
        const heart = document.createElement("button");
        heart.className = "heart";
        heart.type = "button";
        heart.setAttribute("aria-label", `Save ${listing.title}`);
        heart.appendChild(heartIcon.cloneNode(true));
        const photoCount = document.createElement("span");
        photoCount.className = "photo-count";
        photoCount.textContent = "1 photo";
        image.append(badge, heart, photoCount);

        const body = document.createElement("div");
        body.className = "card-body";
        const priceLine = document.createElement("div");
        priceLine.className = "price-line";
        const price = document.createElement("div");
        price.className = "price";
        price.textContent = formatPrice(listing);
        const stats = document.createElement("div");
        stats.className = "beds";
        stats.textContent = `${listing.beds} BHK · ${listing.baths} bath · ${Number(listing.area).toLocaleString("en-IN")} sq.ft.`;
        priceLine.append(price, stats);
        const address = document.createElement("p");
        address.className = "address";
        address.textContent = listing.address;
        const description = document.createElement("p");
        description.className = "listing-description";
        description.textContent = listing.description;
        const amenities = document.createElement("p");
        amenities.className = "listing-amenities";
        amenities.textContent = (listing.amenities || []).join(" · ");
        const footer = document.createElement("div");
        footer.className = "card-bottom";
        const title = document.createElement("span");
        title.className = "property-name";
        title.textContent = listing.title;
        const type = document.createElement("span");
        type.className = "listing-type";
        type.textContent = listing.listing === "rent" ? "For rent" : "For sale";
        footer.append(title, type);
        body.append(priceLine, address, description, amenities, footer);
        card.append(image, body);
        return card;
      }

      function renderListings() {
        const sorted = [...listingRecords];
        const priceDirection = sortSelect?.value === "price-low" ? 1 : sortSelect?.value === "price-high" ? -1 : 0;
        if (priceDirection) {
          sorted.sort((a, b) => {
            const priceDifference = Number(a.price) - Number(b.price);
            return priceDifference ? priceDirection * priceDifference : a.title.localeCompare(b.title, "en");
          });
        }
        cards = sorted.map(createListingCard);
        listingGrid.replaceChildren(...cards, emptyState);
        applyFilters();
      }

      function saveListings(nextListings, successMessage) {
        try {
          localStorage.setItem("siddharth-infratech-listings", JSON.stringify(nextListings));
        } catch (error) {
          showToast(`Could not save listings in this browser: ${error.message}`);
          return false;
        }
        listingRecords = nextListings;
        renderListings();
        renderAdminListings();
        showToast(successMessage);
        return true;
      }

      const adminBackdrop = document.getElementById("admin-backdrop");
      const adminLogin = document.getElementById("admin-login");
      const adminDashboard = document.getElementById("admin-dashboard");
      const adminLoginForm = document.getElementById("admin-login-form");
      const listingForm = document.getElementById("listing-form");
      const adminListingList = document.getElementById("admin-listing-list");
      const adminListingCount = document.getElementById("admin-listing-count");
      let adminSignedIn = false;

      function openAdminPanel() {
        adminBackdrop.hidden = false;
        adminLogin.hidden = adminSignedIn;
        adminDashboard.hidden = !adminSignedIn;
        if (adminSignedIn) renderAdminListings();
      }

      function closeAdminPanel() {
        if (isAdminRoute) {
          window.location.href = new URL("./index.html", window.location.href).href;
          return;
        }
        adminBackdrop.hidden = true;
      }

      function resetListingForm() {
        listingForm.reset();
        listingForm.elements.id.value = "";
        document.getElementById("listing-form-title").textContent = "Add a listing";
        document.getElementById("listing-submit").textContent = "Publish listing";
        document.getElementById("listing-cancel").hidden = true;
      }

      function renderAdminListings() {
        if (!adminListingList) return;
        adminListingCount.textContent = `${listingRecords.length} total`;
        if (!listingRecords.length) {
          const empty = document.createElement("p");
          empty.className = "admin-empty";
          empty.textContent = "No listings yet. Add your first builder floor.";
          adminListingList.replaceChildren(empty);
          return;
        }
        const rows = listingRecords.map(listing => {
          const row = document.createElement("article");
          row.className = "admin-listing-row";
          const info = document.createElement("div");
          const name = document.createElement("strong");
          name.textContent = listing.title;
          const address = document.createElement("span");
          address.textContent = `${listing.address} · ${formatPrice(listing)}`;
          info.append(name, address);
          const actions = document.createElement("div");
          actions.className = "admin-row-actions";
          const edit = document.createElement("button");
          edit.type = "button";
          edit.className = "admin-edit";
          edit.dataset.action = "edit";
          edit.dataset.id = listing.id;
          edit.textContent = "Edit";
          const remove = document.createElement("button");
          remove.type = "button";
          remove.className = "admin-delete";
          remove.dataset.action = "delete";
          remove.dataset.id = listing.id;
          remove.textContent = "Delete";
          actions.append(edit, remove);
          row.append(info, actions);
          return row;
        });
        adminListingList.replaceChildren(...rows);
      }

      document.getElementById("admin-close").addEventListener("click", closeAdminPanel);
      adminBackdrop.addEventListener("click", event => {
        if (event.target === adminBackdrop) closeAdminPanel();
      });
      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !adminBackdrop.hidden) closeAdminPanel();
      });
      adminLoginForm.addEventListener("submit", event => {
        event.preventDefault();
        const formData = new FormData(adminLoginForm);
        const email = String(formData.get("email")).trim().toLowerCase();
        const password = String(formData.get("password"));
        if (email !== "owner@siddharthinfratech.com" || password !== "floor123") {
          showToast("Demo login details do not match.");
          return;
        }
        adminSignedIn = true;
        adminLogin.hidden = true;
        adminDashboard.hidden = false;
        renderAdminListings();
        showToast("Signed in to the demo owner panel.");
      });
      document.getElementById("admin-logout").addEventListener("click", () => {
        adminSignedIn = false;
        resetListingForm();
        adminDashboard.hidden = true;
        adminLogin.hidden = false;
        showToast("Signed out.");
      });
      document.getElementById("listing-cancel").addEventListener("click", resetListingForm);
      listingForm.addEventListener("submit", event => {
        event.preventDefault();
        const formData = new FormData(listingForm);
        const image = String(formData.get("image")).trim();
        if (!validPhotoUrl(image)) {
          showToast("Use a valid http or https photo URL.");
          return;
        }
        const title = String(formData.get("title")).trim();
        const address = String(formData.get("address")).trim();
        const description = String(formData.get("description")).trim();
        const amenities = String(formData.get("amenities")).split(",").map(item => item.trim()).filter(Boolean);
        const listing = {
          id: String(formData.get("id") || `listing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
          title,
          listing: String(formData.get("listing")),
          price: Number(formData.get("price")),
          beds: Number(formData.get("beds")),
          baths: Number(formData.get("baths")),
          area: Number(formData.get("area")),
          address,
          badge: String(formData.get("badge")).trim() || "NEW LISTING",
          image,
          description,
          amenities,
          search: `${title} ${address} ${description} ${amenities.join(" ")}`.toLowerCase()
        };
        if (!listing.price || !listing.beds || !listing.baths || !listing.area || !title || !address || !description) {
          showToast("Fill in all required listing details.");
          return;
        }
        if (listing.price > 7000000) {
          showToast("Listing prices must be ₹70 L or less.");
          return;
        }
        const isEditing = Boolean(formData.get("id"));
        const nextListings = isEditing
          ? listingRecords.map(existing => existing.id === listing.id ? listing : existing)
          : [listing, ...listingRecords];
        if (saveListings(nextListings, isEditing ? "Listing updated and published." : "New listing published on the website.")) {
          resetListingForm();
        }
      });
      adminListingList.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const listing = listingRecords.find(item => item.id === button.dataset.id);
        if (!listing) return;
        if (button.dataset.action === "edit") {
          for (const [key, value] of Object.entries({
            id: listing.id,
            title: listing.title,
            listing: listing.listing,
            price: listing.price,
            beds: listing.beds,
            baths: listing.baths,
            area: listing.area,
            address: listing.address,
            badge: listing.badge,
            image: listing.image,
            description: listing.description,
            amenities: (listing.amenities || []).join(", ")
          })) listingForm.elements[key].value = value;
          document.getElementById("listing-form-title").textContent = "Edit listing";
          document.getElementById("listing-submit").textContent = "Save changes";
          document.getElementById("listing-cancel").hidden = false;
          listingForm.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        if (button.dataset.action === "delete" && window.confirm(`Delete "${listing.title}" from the listings?`)) {
          const nextListings = listingRecords.filter(item => item.id !== listing.id);
          saveListings(nextListings, "Listing deleted.");
          resetListingForm();
        }
      });

      function applyFilters() {
        const query = searchInput.value.trim().toLowerCase();
        const words = query.split(/\s+/).filter(Boolean).filter(word => !["a", "an", "the", "with", "near", "in", "under", "bed", "bedroom", "bedrooms", "sunny", "home", "homes", "place", "to", "and", "for", "me"].includes(word));
        let visible = 0;
        cards.forEach(card => {
          const text = card.dataset.search;
          const queryMatch = !words.length || words.some(word => text.includes(word));
          const priceMatch = !activeFilter || activeFilter.type !== "price" || (card.dataset.listing === "sale" && Number(card.dataset.price) <= activeFilter.max);
          const bedsMatch = !activeFilter || activeFilter.type !== "beds" || Number(card.dataset.beds) >= activeFilter.min;
          const typeMatch = !activeFilter || activeFilter.type !== "type" || card.dataset.type === activeFilter.value;
          const show = queryMatch && priceMatch && bedsMatch && typeMatch;
          card.style.display = show ? "" : "none";
          if (show) visible++;
        });
        resultCount.textContent = `${visible} ${visible === 1 ? "home" : "homes"}`;
        emptyState.style.display = visible ? "none" : "block";
      }

      renderListings();

      document.getElementById("search-form").addEventListener("submit", event => {
        event.preventDefault();
        applyFilters();
        document.getElementById("homes").scrollIntoView({ behavior: "smooth", block: "start" });
      });
      searchInput.addEventListener("input", applyFilters);

      function setFilter(filter, label) {
        activeFilter = filter;
        filterChipText.textContent = label;
        filterChip.classList.add("visible");
        applyFilters();
      }
      document.getElementById("price-filter").addEventListener("click", () => {
        if (activeFilter?.type === "price") { activeFilter = null; filterChip.classList.remove("visible"); applyFilters(); return; }
        setFilter({ type: "price", max: 7000000 }, "Up to ₹70 L");
      });
      document.getElementById("beds-filter").addEventListener("click", () => {
        if (activeFilter?.type === "beds") { activeFilter = null; filterChip.classList.remove("visible"); applyFilters(); return; }
        setFilter({ type: "beds", min: 3 }, "3+ BHK");
      });
      document.getElementById("type-filter").addEventListener("click", () => {
        if (activeFilter?.type === "type") { activeFilter = null; filterChip.classList.remove("visible"); applyFilters(); return; }
        setFilter({ type: "type", value: "builder-floor" }, "Builder floors");
      });
      document.getElementById("more-filter").addEventListener("click", () => showToast("More filters are coming soon."));
      document.getElementById("clear-filter").addEventListener("click", () => {
        activeFilter = null;
        filterChip.classList.remove("visible");
        applyFilters();
      });

      listingGrid.addEventListener("click", event => {
        const button = event.target.closest(".heart");
        if (!button) return;
        button.classList.toggle("saved");
        const name = button.getAttribute("aria-label").replace("Save ", "");
        showToast(button.classList.contains("saved") ? `${name} saved to your favorites` : `${name} removed from favorites`);
      });

      sortSelect.addEventListener("change", () => {
        renderListings();
      });

      document.getElementById("map-toggle").addEventListener("click", event => {
        const button = event.currentTarget;
        const isMap = button.dataset.map === "true";
        button.dataset.map = String(!isMap);
        button.querySelector("span").textContent = isMap ? "Map view" : "List view";
        showToast(isMap ? "Back to list view" : "Map preview coming soon");
      });

      const voiceButton = document.getElementById("voice-search");
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      function startVoice(onResult, button) {
        if (!SpeechRecognition) {
          showToast("Voice search isn't supported in this browser. Try Chrome or Edge.");
          return;
        }
        const recognition = new SpeechRecognition();
        recognition.lang = navigator.language || "en-US";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        button.classList.add("listening");
        recognition.onresult = event => onResult(event.results[0][0].transcript);
        recognition.onerror = event => showToast(event.error === "not-allowed" ? "Allow microphone access to use voice search." : "Sorry, I couldn't hear that. Please try again.");
        recognition.onend = () => button.classList.remove("listening");
        try { recognition.start(); } catch { button.classList.remove("listening"); showToast("Voice search is already listening."); }
      }
      voiceButton.addEventListener("click", () => startVoice(transcript => {
        searchInput.value = transcript;
        applyFilters();
        showToast(`Searching for “${transcript}”`);
      }, voiceButton));

      const panel = document.getElementById("assistant-panel");
      const assistantToggle = document.getElementById("assistant-toggle");
      function toggleAssistant(open) {
        panel.classList.toggle("open", open);
        assistantToggle.setAttribute("aria-expanded", String(open));
      }
      assistantToggle.addEventListener("click", () => toggleAssistant(!panel.classList.contains("open")));
      document.getElementById("close-chat").addEventListener("click", () => toggleAssistant(false));
      const chatMessages = document.getElementById("chat-messages");
      const chatInput = document.getElementById("chat-input");
      document.getElementById("contact-cta").addEventListener("click", event => {
        event.preventDefault();
        toggleAssistant(true);
        chatInput.focus();
      });

      function addMessage(text, kind) {
        const message = document.createElement("div");
        message.className = `message ${kind}`;
        message.textContent = text;
        chatMessages.appendChild(message);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }
      function respondToMessage(text) {
        const normalized = text.toLowerCase();
        if ((normalized.includes("under") || normalized.includes("up to")) && (normalized.includes("70") || normalized.includes("90") || normalized.includes("crore") || normalized.includes("1 cr"))) {
          searchInput.value = "";
          const max = normalized.includes("70") ? 7000000 : normalized.includes("90") && !normalized.includes("crore") && !normalized.includes("1 cr") ? 9000000 : 10000000;
          const label = max === 7000000 ? "Up to ₹70 L" : max === 9000000 ? "Under ₹90 L" : "Under ₹1 Cr";
          setFilter({ type: "price", max }, label);
          return "I’ve narrowed the homes to your budget. Want to tell me which neighborhood feels right?";
        }
        if (normalized.includes("bed")) {
          searchInput.value = "";
          setFilter({ type: "beds", min: 3 }, "3+ BHK");
          return "Done — I’m showing homes with three or more bedrooms. You can adjust the filters any time.";
        }
        if (normalized.includes("park")) {
          searchInput.value = "park";
          activeFilter = null;
          filterChip.classList.remove("visible");
          applyFilters();
          return "I’m showing homes with park and community-amenity details. Ask us to confirm the exact facilities for a project.";
        }
        searchInput.value = text;
        activeFilter = null;
        filterChip.classList.remove("visible");
        applyFilters();
        return "I’ve searched the listings for that. Try adding a budget or neighborhood to make your matches more specific.";
      }
      document.getElementById("chat-form").addEventListener("submit", event => {
        event.preventDefault();
        const text = chatInput.value.trim();
        if (!text) return;
        addMessage(text, "user");
        chatInput.value = "";
        setTimeout(() => addMessage(respondToMessage(text), "bot"), 350);
      });
      document.querySelectorAll(".quick-prompts button").forEach(button => button.addEventListener("click", () => {
        chatInput.value = button.textContent;
        document.getElementById("chat-form").requestSubmit();
      }));
      document.getElementById("chat-mic").addEventListener("click", event => startVoice(transcript => {
        chatInput.value = transcript;
        document.getElementById("chat-form").requestSubmit();
      }, event.currentTarget));
