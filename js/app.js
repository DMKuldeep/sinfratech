const cards = [...document.querySelectorAll(".property-card")];
      const searchInput = document.getElementById("search-input");
      const resultCount = document.getElementById("result-count");
      const emptyState = document.getElementById("empty-state");
      const toast = document.getElementById("toast");
      const filterChip = document.getElementById("filter-chip");
      const filterChipText = document.getElementById("filter-chip-text");
      let activeFilter = null;
      let toastTimer;

      function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
      }

      function applyFilters() {
        const query = searchInput.value.trim().toLowerCase();
        const words = query.split(/\s+/).filter(Boolean).filter(word => !["a", "an", "the", "with", "near", "in", "under", "bed", "bedroom", "bedrooms", "sunny", "home", "homes", "place", "to", "and", "for", "me"].includes(word));
        let visible = 0;
        cards.forEach(card => {
          const text = `${card.dataset.search} ${card.querySelector(".address").textContent} ${card.querySelector(".property-name").textContent}`.toLowerCase();
          const queryMatch = !words.length || words.some(word => text.includes(word)) || (query.includes("sunny") && card.dataset.search.includes("sunny"));
          const priceMatch = !activeFilter || activeFilter.type !== "price" || (card.dataset.listing === "sale" && Number(card.dataset.price) < activeFilter.max);
          const bedsMatch = !activeFilter || activeFilter.type !== "beds" || Number(card.dataset.beds) >= activeFilter.min;
          const typeMatch = !activeFilter || activeFilter.type !== "type" || card.dataset.type === activeFilter.value;
          const show = queryMatch && priceMatch && bedsMatch && typeMatch;
          card.style.display = show ? "" : "none";
          if (show) visible++;
        });
        resultCount.textContent = `${visible} ${visible === 1 ? "home" : "homes"}`;
        emptyState.style.display = visible ? "none" : "block";
      }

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
        setFilter({ type: "price", max: 1000000 }, "Under $1M");
      });
      document.getElementById("beds-filter").addEventListener("click", () => {
        if (activeFilter?.type === "beds") { activeFilter = null; filterChip.classList.remove("visible"); applyFilters(); return; }
        setFilter({ type: "beds", min: 3 }, "3+ beds");
      });
      document.getElementById("type-filter").addEventListener("click", () => {
        if (activeFilter?.type === "type") { activeFilter = null; filterChip.classList.remove("visible"); applyFilters(); return; }
        setFilter({ type: "type", value: "house" }, "Houses");
      });
      document.getElementById("more-filter").addEventListener("click", () => showToast("More filters are coming soon."));
      document.getElementById("clear-filter").addEventListener("click", () => {
        activeFilter = null;
        filterChip.classList.remove("visible");
        applyFilters();
      });

      document.querySelectorAll(".heart").forEach(button => button.addEventListener("click", () => {
        button.classList.toggle("saved");
        const name = button.getAttribute("aria-label").replace("Save ", "");
        showToast(button.classList.contains("saved") ? `${name} saved to your favorites` : `${name} removed from favorites`);
      }));

      const sortSelect = document.querySelector(".sort-select");
      sortSelect.addEventListener("change", () => {
        const grid = document.getElementById("listing-grid");
        const sorted = [...cards].sort((a, b) => {
          const difference = Number(a.dataset.price) - Number(b.dataset.price);
          return sortSelect.value === "Price: low to high" ? difference : sortSelect.value === "Price: high to low" ? -difference : cards.indexOf(a) - cards.indexOf(b);
        });
        sorted.forEach(card => grid.insertBefore(card, emptyState));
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

      function addMessage(text, kind) {
        const message = document.createElement("div");
        message.className = `message ${kind}`;
        message.textContent = text;
        chatMessages.appendChild(message);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }
      function respondToMessage(text) {
        const normalized = text.toLowerCase();
        if (normalized.includes("under") && (normalized.includes("900") || normalized.includes("million") || normalized.includes("1m"))) {
          searchInput.value = "";
          setFilter({ type: "price", max: normalized.includes("900") ? 900000 : 1000000 }, normalized.includes("900") ? "Under $900k" : "Under $1M");
          return "I’ve narrowed the homes to your budget. Want to tell me which neighborhood feels right?";
        }
        if (normalized.includes("bed")) {
          searchInput.value = "";
          setFilter({ type: "beds", min: 3 }, "3+ beds");
          return "Done — I’m showing homes with three or more bedrooms. You can adjust the filters any time.";
        }
        if (normalized.includes("park")) {
          searchInput.value = "park";
          activeFilter = null;
          filterChip.classList.remove("visible");
          applyFilters();
          return "I found a few homes in green, walkable neighborhoods. Williamsburg and Park Slope are lovely places to start.";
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
