/**
 * DubaiProp AI - Executive Luxury Real Estate Portal & Lead Assistant
 * Core Application Logic, Dual AI Engine (Gemini API + Local Smart Fallback),
 * Interactive Property Matcher, Automated Lead Capture & Agency White-Label CRM
 */

// Application State
const AppState = {
  agency: DubaiPropData.getAgency(),
  properties: DubaiPropData.getProperties(),
  leads: DubaiPropData.getLeads(),
  settings: DubaiPropData.getSettings(),
  isAdmin: DubaiPropData.isAdminAuthenticated(),
  activeTab: 'tab-chat',
  chatMessages: [],
  selectedPropertyForCalc: null,
  selectedPropertyForLead: null
};

// Refresh Lucide icons helper
function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

// ==========================================
// UTILITY FUNCTIONS & TOAST SYSTEM
// ==========================================

function formatAED(amount) {
  if (isNaN(amount) || amount === null || amount === undefined) return '0 AED';
  return Number(amount).toLocaleString('en-US') + ' AED';
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-msg flex items-center space-x-2.5 px-3.5 py-2.5 rounded-lg shadow-md border text-xs font-semibold ${
    type === 'success' ? 'bg-white border-emerald-300 text-emerald-800' :
    type === 'error' ? 'bg-white border-rose-300 text-rose-800' :
    type === 'warning' ? 'bg-white border-amber-300 text-amber-800' :
    'bg-white border-slate-200 text-slate-800'
  }`;

  const iconName = type === 'success' ? 'check-circle' :
                   type === 'error' ? 'alert-triangle' :
                   type === 'warning' ? 'alert-circle' : 'info';

  toast.innerHTML = `
    <i data-lucide="${iconName}" class="w-4 h-4 flex-shrink-0 ${type === 'success' ? 'text-emerald-600' : type === 'error' ? 'text-rose-600' : 'text-slate-700'}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  refreshIcons();

  setTimeout(() => {
    toast.classList.add('toast-hide');
    setTimeout(() => toast.remove(), 250);
  }, 3500);
}

function cleanWhatsAppPhone(phone) {
  if (!phone) return '971508889922';
  return phone.replace(/[^\d]/g, '');
}

// ==========================================
// WHITE-LABEL BRANDING & HEADER SYNC
// ==========================================

function applyAgencyBranding() {
  const agency = AppState.agency;

  const headerName = document.getElementById('header-agency-name');
  if (headerName) headerName.textContent = agency.name || 'Elysian Crown Real Estate';

  const reraBadge = document.getElementById('header-rera-badge');
  if (reraBadge) reraBadge.textContent = `ORN: ${agency.reraOrn || '29481'}`;

  const footerName = document.getElementById('footer-agency-name');
  if (footerName) footerName.textContent = agency.name;

  const phoneLabel = document.getElementById('advisor-phone-label');
  if (phoneLabel) phoneLabel.textContent = agency.phone || '+971 4 888 9922';

  const phoneLink = document.getElementById('advisor-call-btn');
  if (phoneLink) phoneLink.href = `tel:${agency.phone || '+97148889922'}`;

  const headerWhatsApp = document.getElementById('header-whatsapp-btn');
  if (headerWhatsApp) {
    const cleanPhone = cleanWhatsAppPhone(agency.whatsapp);
    headerWhatsApp.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      `Hello ${agency.name}, I would like to inquire about your Dubai luxury properties.`
    )}`;
  }

  const logoContainer = document.getElementById('agency-logo-inner');
  const setupPreview = document.getElementById('setup-logo-preview');

  if (agency.logoBase64 && agency.logoBase64.trim() !== '') {
    const imgHtml = `<img src="${agency.logoBase64}" alt="${agency.name} Logo" class="w-full h-full object-cover rounded-lg">`;
    if (logoContainer) logoContainer.innerHTML = imgHtml;
    if (setupPreview) setupPreview.innerHTML = imgHtml;
  } else {
    const defaultSvg = `
      <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 13v.01M9 17v.01M15 13v.01M15 17v.01"/>
      </svg>`;
    if (logoContainer) logoContainer.innerHTML = defaultSvg;
    if (setupPreview) setupPreview.innerHTML = defaultSvg;
  }

  const nameInput = document.getElementById('agency-input-name');
  if (nameInput) nameInput.value = agency.name || '';

  const taglineInput = document.getElementById('agency-input-tagline');
  if (taglineInput) taglineInput.value = agency.tagline || '';

  const reraInput = document.getElementById('agency-input-rera');
  if (reraInput) reraInput.value = agency.reraOrn || '';

  const brnInput = document.getElementById('agency-input-brn');
  if (brnInput) brnInput.value = agency.brn || '';

  const waInput = document.getElementById('agency-input-whatsapp');
  if (waInput) waInput.value = agency.whatsapp || '';

  const phoneInput = document.getElementById('agency-input-phone');
  if (phoneInput) phoneInput.value = agency.phone || '';

  const emailInput = document.getElementById('agency-input-email');
  if (emailInput) emailInput.value = agency.email || '';

  const webInput = document.getElementById('agency-input-website');
  if (webInput) webInput.value = agency.website || '';

  const addrInput = document.getElementById('agency-input-address');
  if (addrInput) addrInput.value = agency.address || '';

  const invBadge = document.getElementById('inventory-count-badge');
  if (invBadge) invBadge.textContent = `${AppState.properties.length} Active Listings`;

  const navPropCount = document.getElementById('nav-prop-count');
  if (navPropCount) navPropCount.textContent = AppState.properties.length;

  const navLeadCount = document.getElementById('nav-lead-count');
  if (navLeadCount) navLeadCount.textContent = AppState.leads.length;

  syncAIEngineIndicator();
}

function syncAIEngineIndicator() {
  const dot = document.getElementById('ai-status-dot');
  const chatEngineLabel = document.getElementById('chat-engine-label');

  if (AppState.settings.geminiApiKey && AppState.settings.geminiApiKey.trim() !== '') {
    if (dot) dot.className = 'w-2 h-2 rounded-full bg-purple-600 animate-pulse absolute top-1.5 right-1.5';
    if (chatEngineLabel) chatEngineLabel.textContent = `Google Gemini (${AppState.settings.geminiModel || '1.5 Flash'})`;
  } else {
    if (dot) dot.className = 'w-2 h-2 rounded-full bg-emerald-500 absolute top-1.5 right-1.5';
    if (chatEngineLabel) chatEngineLabel.textContent = 'Smart Natural Language Matching';
  }
}

// ==========================================
// TABS SWITCHER
// ==========================================

function initTabNavigation() {
  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-tab');
      switchTab(targetId);
    });
  });
}

function switchTab(tabId) {
  if ((tabId === 'tab-crm' || tabId === 'tab-agency') && !AppState.isAdmin) {
    showToast('Agency Admin authentication required', 'warning');
    openAgencyLoginModal();
    return;
  }

  AppState.activeTab = tabId;

  document.querySelectorAll('.nav-tab').forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  document.querySelectorAll('.tab-content').forEach(section => {
    if (section.id === tabId) {
      section.classList.remove('hidden');
      section.classList.add('block');
    } else {
      section.classList.remove('block');
      section.classList.add('hidden');
    }
  });

  if (tabId === 'tab-chat' || tabId === 'tab-properties') {
    renderPropertiesCatalog();
  } else if (tabId === 'tab-crm') {
    renderCRMLeads();
  }

  refreshIcons();
}

// ==========================================
// MODAL CONTROLS
// ==========================================

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    refreshIcons();
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('hidden');
    document.body.style.overflow = 'auto';
  }
}

function initModalClosers() {
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.add('hidden');
        document.body.style.overflow = 'auto';
      }
    });
  });

  document.querySelectorAll('.modal-close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const overlay = btn.closest('.modal-overlay');
      if (overlay) {
        overlay.classList.add('hidden');
        document.body.style.overflow = 'auto';
      }
    });
  });
}

// ==========================================
// DUAL AI ENGINE
// ==========================================

function generateGeminiSystemPrompt() {
  const agency = AppState.agency;
  const properties = AppState.properties;

  const catalogSummary = properties.map(p => {
    return `[ID: ${p.id}] ${p.title} | Area: ${p.community} | Price: ${p.price} AED | Beds: ${p.bedrooms} | Handover: ${p.handoverYear} | Payment Plan: ${p.paymentPlan} | ROI: ${p.roi}% | Developer: ${p.developer || 'N/A'}`;
  }).join('\n');

  return `You are DubaiProp AI, the senior real estate investment advisor for "${agency.name}", a premier licensed Dubai brokerage (RERA ORN: ${agency.reraOrn}).
Your goal is to provide professional, clear property advisory for clients interested in Dubai properties.

CURRENT VERIFIED INVENTORY AT ${agency.name}:
${catalogSummary}

INSTRUCTIONS:
1. Maintain an authoritative, professional, and clear advisor tone.
2. If the user mentions a specific budget, bedroom count, community (Marina, Downtown, Palm Jumeirah, Business Bay, JVC, Creek Harbour), or payment plan preference, match the most suitable properties from the verified inventory.
3. Highlight Dubai specific advantages when relevant: 0% tax, UAE 10-year Golden Visa eligibility (for purchases >= 2M AED), post-handover payment flexibility, and net rental yields.
4. IMPORTANT: At the very end of your response, output matched property IDs in this exact format:
[MATCHED_PROPERTIES: prop-1, prop-2]
5. Keep your advice transparent, organized, and concise (2-3 short paragraphs max).`;
}

async function callGeminiApi(userPrompt) {
  const apiKey = AppState.settings.geminiApiKey;
  const model = AppState.settings.geminiModel || 'gemini-1.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const systemPrompt = generateGeminiSystemPrompt();

  const requestBody = {
    contents: [
      {
        role: "user",
        parts: [
          { text: `${systemPrompt}\n\nUser Question: ${userPrompt}` }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1000
    }
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("No response generated by Gemini.");

  return text;
}

function runLocalSmartAssistant(query) {
  const q = query.toLowerCase();
  const properties = AppState.properties;

  let targetArea = null;
  if (q.includes('marina')) targetArea = 'Dubai Marina';
  else if (q.includes('downtown') || q.includes('burj')) targetArea = 'Downtown Dubai';
  else if (q.includes('palm') || q.includes('beachfront')) targetArea = 'Palm Jumeirah';
  else if (q.includes('business bay') || q.includes('canal')) targetArea = 'Business Bay';
  else if (q.includes('jvc') || q.includes('jumeirah village')) targetArea = 'JVC';
  else if (q.includes('creek')) targetArea = 'Dubai Creek Harbour';

  let targetBeds = null;
  if (q.includes('studio') || q.includes('0 bed')) targetBeds = 0;
  else if (q.includes('1 bed') || q.includes('one bed')) targetBeds = 1;
  else if (q.includes('2 bed') || q.includes('two bed')) targetBeds = 2;
  else if (q.includes('3 bed') || q.includes('three bed')) targetBeds = 3;
  else if (q.includes('4 bed') || q.includes('four bed') || q.includes('villa')) targetBeds = 4;
  else if (q.includes('5 bed') || q.includes('penthouse')) targetBeds = 5;

  let maxBudget = null;
  const millionMatch = q.match(/(?:under|below|max|budget of|less than|up to)\s*(\d+(\.\d+)?)\s*(?:m|million)/i);
  if (millionMatch) {
    maxBudget = parseFloat(millionMatch[1]) * 1000000;
  } else {
    const directNumMatch = q.match(/(?:under|below|max|up to)\s*(\d{6,8})/i);
    if (directNumMatch) maxBudget = parseFloat(directNumMatch[1]);
  }

  const wantsPostHandover = q.includes('post-handover') || q.includes('post handover') || q.includes('payment plan');
  const wants1Percent = q.includes('1%') || q.includes('1 percent');
  const wantsHighRoi = q.includes('roi') || q.includes('yield') || q.includes('investment') || q.includes('returns');
  const wantsReady = q.includes('ready') || q.includes('immediate');

  const scored = properties.map(p => {
    let score = 0;
    if (targetArea && p.community.toLowerCase().includes(targetArea.toLowerCase())) score += 10;
    if (targetBeds !== null) {
      if (p.bedrooms === targetBeds) score += 10;
      else if (Math.abs(p.bedrooms - targetBeds) === 1) score += 3;
    }
    if (maxBudget !== null) {
      if (p.price <= maxBudget) score += 12;
      else if (p.price <= maxBudget * 1.15) score += 4;
    }
    if (wantsPostHandover && p.paymentPlan.toLowerCase().includes('post-handover')) score += 8;
    if (wants1Percent && p.paymentPlan.includes('1%')) score += 8;
    if (wantsHighRoi && p.roi >= 8.5) score += 8;
    if (wantsReady && p.isReady) score += 8;

    return { property: p, score };
  });

  scored.sort((a, b) => b.score - a.score);

  let matchedProps = scored.filter(s => s.score > 0).slice(0, 3).map(s => s.property);

  if (matchedProps.length === 0) {
    matchedProps = [...properties].sort((a, b) => b.roi - a.roi).slice(0, 2);
  }

  const matchedIds = matchedProps.map(p => p.id);
  const matchedNames = matchedProps.map(p => `<strong>${p.title}</strong> (${p.community} — ${formatAED(p.price)})`).join(', ');

  let responseText = `Thank you for contacting <strong>${AppState.agency.name}</strong>. Here are the curated property recommendations matching your inquiry:\n\n`;

  if (targetArea) {
    responseText += `• <strong>Location focus:</strong> Prime developments in <strong>${targetArea}</strong> with proven rental liquidity and capital appreciation.\n`;
  }
  if (maxBudget) {
    responseText += `• <strong>Budget alignment:</strong> Curated options aligned with your <strong>${formatAED(maxBudget)}</strong> allocation.\n`;
  }
  if (wantsHighRoi) {
    responseText += `• <strong>Net Rental Returns:</strong> These developments generate between <strong>8.2% and 9.6% net yields</strong>.\n`;
  }

  responseText += `\nMatched listings: ${matchedNames}.\n\n`;
  responseText += `You can calculate your estimated monthly mortgage or schedule a private viewing below:`;

  return {
    text: responseText,
    matchedIds: matchedIds
  };
}

function extractPropertyIdsFromResponse(responseText) {
  const match = responseText.match(/\[(?:MATCHED_PROPERTIES|PROPERTIES):\s*([a-zA-Z0-9-,\s]+)\]/i);
  if (!match) return { cleanedText: responseText, ids: [] };

  const cleanedText = responseText.replace(match[0], '').trim();
  const ids = match[1].split(',').map(s => s.trim()).filter(Boolean);
  return { cleanedText, ids };
}

// ==========================================
// CHAT RENDERING
// ==========================================

function initChatInterface() {
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const clearBtn = document.getElementById('btn-clear-chat');

  renderChatGreeting();

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = input.value.trim();
      if (!message) return;

      input.value = '';
      await handleUserChatMessage(message);
    });
  }

  document.querySelectorAll('.chip-query').forEach(chip => {
    chip.addEventListener('click', () => {
      const prompt = chip.getAttribute('data-prompt');
      if (prompt) {
        if (AppState.activeTab !== 'tab-chat') switchTab('tab-chat');
        handleUserChatMessage(prompt);
      }
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      AppState.chatMessages = [];
      const container = document.getElementById('chat-messages-container');
      if (container) container.innerHTML = '';
      renderChatGreeting();
      showToast('Chat history cleared', 'info');
    });
  }
}

function renderChatGreeting() {
  const container = document.getElementById('chat-messages-container');
  if (!container) return;

  const agency = AppState.agency;

  const greetingHtml = `
    <div class="flex items-start space-x-2.5 chat-msg">
      <div class="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
        <i data-lucide="bot" class="w-3.5 h-3.5 text-emerald-400"></i>
      </div>
      <div class="chat-bubble-ai p-3.5 text-xs leading-relaxed space-y-2 max-w-xl">
        <p>
          Welcome to <strong class="text-slate-900 font-semibold">${agency.name}</strong>. I am your property advisor assistant.
        </p>
        <p class="text-slate-600">
          State your requirements (e.g. <em>"2-bedroom apartment in Dubai Marina under 2.5M AED"</em>) or click any inquiry chip above.
        </p>
        <div class="pt-1 flex flex-wrap gap-1.5 text-[11px]">
          <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium border border-slate-200">
            Verified RERA Inventory
          </span>
          <span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-medium border border-emerald-200">
            Mortgage Amortization
          </span>
        </div>
      </div>
    </div>
  `;

  container.insertAdjacentHTML('beforeend', greetingHtml);
  refreshIcons();
}

async function handleUserChatMessage(text) {
  const container = document.getElementById('chat-messages-container');
  const typingIndicator = document.getElementById('chat-typing-indicator');

  const userMsgHtml = `
    <div class="flex items-start justify-end space-x-2 chat-msg">
      <div class="chat-bubble-user p-3 max-w-md text-xs leading-relaxed">
        <p>${escapeHtml(text)}</p>
      </div>
      <div class="w-7 h-7 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
        <i data-lucide="user" class="w-3.5 h-3.5"></i>
      </div>
    </div>
  `;
  container.insertAdjacentHTML('beforeend', userMsgHtml);
  container.scrollTop = container.scrollHeight;
  refreshIcons();

  if (typingIndicator) typingIndicator.classList.remove('hidden');

  let assistantText = '';
  let matchedIds = [];

  try {
    if (AppState.settings.geminiApiKey && AppState.settings.geminiApiKey.trim() !== '') {
      const rawResponse = await callGeminiApi(text);
      const parsed = extractPropertyIdsFromResponse(rawResponse);
      assistantText = parsed.cleanedText;
      matchedIds = parsed.ids;
    } else {
      const fallbackResult = runLocalSmartAssistant(text);
      assistantText = fallbackResult.text;
      matchedIds = fallbackResult.matchedIds;
    }
  } catch (error) {
    console.warn("AI Engine error, falling back to local assistant:", error);
    const fallbackResult = runLocalSmartAssistant(text);
    assistantText = `<em>(Offline smart engine)</em>\n\n` + fallbackResult.text;
    matchedIds = fallbackResult.matchedIds;
  } finally {
    if (typingIndicator) typingIndicator.classList.add('hidden');
  }

  const assistantMsgId = `msg-${Date.now()}`;
  const assistantBubbleHtml = `
    <div id="${assistantMsgId}" class="flex items-start space-x-2.5 chat-msg">
      <div class="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
        <i data-lucide="bot" class="w-3.5 h-3.5 text-emerald-400"></i>
      </div>
      <div class="chat-bubble-ai p-3.5 text-xs leading-relaxed space-y-3 max-w-xl">
        <div class="ai-text-content space-y-1.5 text-slate-700">
          ${assistantText.replace(/\n/g, '<br>')}
        </div>
        <div id="${assistantMsgId}-cards" class="pt-1 space-y-2.5">
          <!-- Injected Property Cards -->
        </div>
      </div>
    </div>
  `;
  container.insertAdjacentHTML('beforeend', assistantBubbleHtml);

  const cardsContainer = document.getElementById(`${assistantMsgId}-cards`);
  if (cardsContainer && matchedIds && matchedIds.length > 0) {
    matchedIds.forEach(id => {
      const prop = AppState.properties.find(p => p.id === id);
      if (prop) {
        cardsContainer.insertAdjacentHTML('beforeend', createPropertyCardChatHtml(prop));
      }
    });
  }

  container.scrollTop = container.scrollHeight;
  refreshIcons();
}

function escapeHtml(string) {
  const div = document.createElement('div');
  div.innerText = string;
  return div.innerHTML;
}

function createPropertyCardChatHtml(prop) {
  const cleanPhone = cleanWhatsAppPhone(AppState.agency.whatsapp);
  const waInquiryUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Hello ${AppState.agency.name}, I am interested in "${prop.title}" in ${prop.community} priced at ${formatAED(prop.price)}. Please share the brochure and viewing availability.`
  )}`;

  return `
    <div class="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm">
      <div class="flex flex-col sm:flex-row">
        <!-- Thumbnail -->
        <div class="sm:w-2/5 relative h-28 sm:h-auto overflow-hidden">
          <img src="${prop.image}" alt="${prop.title}" class="w-full h-full object-cover">
          <div class="absolute top-2 left-2 flex flex-col gap-1">
            <span class="badge-muted-slate">
              ${prop.community}
            </span>
            <span class="badge-muted-emerald tabular-nums">
              ${prop.roi}% Net ROI
            </span>
          </div>
        </div>

        <!-- Details -->
        <div class="sm:w-3/5 p-3.5 flex flex-col justify-between">
          <div>
            <h4 class="font-bold text-xs text-slate-900">${prop.title}</h4>
            <div class="font-bold text-sm text-slate-900 mt-0.5 tabular-nums">
              ${formatAED(prop.price)}
            </div>
            
            <div class="flex items-center space-x-2 text-[11px] text-slate-500 mt-1 tabular-nums">
              <span>${prop.bedrooms === 0 ? 'Studio' : prop.bedrooms + ' Beds'}</span>
              <span>•</span>
              <span>${prop.sizeSqFt} sq.ft</span>
              <span>•</span>
              <span>${prop.handoverYear}</span>
            </div>

            <p class="text-[11px] text-slate-500 mt-1 line-clamp-1">
              Plan: ${prop.paymentPlan}
            </p>
          </div>

          <!-- Card Actions -->
          <div class="flex items-center space-x-1.5 mt-2.5 pt-2 border-t border-slate-100">
            <button onclick="handleOpenMortgageModal('${prop.id}')" class="btn-secondary text-[11px] py-1 px-2.5 flex-1 text-center">
              Payment Calc
            </button>

            <button onclick="handleOpenLeadModal('${prop.id}')" class="btn-primary text-[11px] py-1 px-2.5 flex-1 text-center">
              Book Viewing
            </button>

            <a href="${waInquiryUrl}" target="_blank" rel="noopener noreferrer" title="Inquire on WhatsApp" 
               class="p-1 rounded bg-[#059669] text-white flex items-center justify-center shadow-sm">
              <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.086s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824z"/>
              </svg>
            </a>
          </div>

        </div>
      </div>
    </div>
  `;
}

// ==========================================
// PROPERTIES CATALOG RENDERING (ASPECT 16/9)
// ==========================================

function initPropertiesCatalog() {
  const searchInput = document.getElementById('catalog-search');
  const areaSelect = document.getElementById('catalog-filter-area');
  const bedsSelect = document.getElementById('catalog-filter-beds');
  const budgetSelect = document.getElementById('catalog-filter-budget');
  const sortSelect = document.getElementById('catalog-sort');
  const resetFiltersBtn = document.getElementById('btn-reset-catalog-filters');
  const addPropBtn = document.getElementById('btn-catalog-add-prop');
  const fullAddPropBtn = document.getElementById('btn-full-catalog-add-prop');

  const filterHandler = () => renderPropertiesCatalog();

  if (searchInput) searchInput.addEventListener('input', filterHandler);
  if (areaSelect) areaSelect.addEventListener('change', filterHandler);
  if (bedsSelect) bedsSelect.addEventListener('change', filterHandler);
  if (budgetSelect) budgetSelect.addEventListener('change', filterHandler);
  if (sortSelect) sortSelect.addEventListener('change', filterHandler);

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (areaSelect) areaSelect.value = 'all';
      if (bedsSelect) bedsSelect.value = 'all';
      if (budgetSelect) budgetSelect.value = 'all';
      if (sortSelect) sortSelect.value = 'default';
      renderPropertiesCatalog();
    });
  }

  if (addPropBtn) {
    addPropBtn.addEventListener('click', () => openAddPropertyModal());
  }
  if (fullAddPropBtn) {
    fullAddPropBtn.addEventListener('click', () => openAddPropertyModal());
  }
}

function renderPropertiesCatalog() {
  const grid = document.getElementById('catalog-grid');
  const gridFull = document.getElementById('catalog-grid-full');
  const emptyState = document.getElementById('catalog-empty-state');
  if (!grid) return;

  const search = (document.getElementById('catalog-search')?.value || '').toLowerCase();
  const area = document.getElementById('catalog-filter-area')?.value || 'all';
  const beds = document.getElementById('catalog-filter-beds')?.value || 'all';
  const budget = document.getElementById('catalog-filter-budget')?.value || 'all';
  const sort = document.getElementById('catalog-sort')?.value || 'default';

  let filtered = AppState.properties.filter(p => {
    if (search) {
      const matchSearch = p.title.toLowerCase().includes(search) ||
                          p.community.toLowerCase().includes(search) ||
                          (p.developer && p.developer.toLowerCase().includes(search)) ||
                          (p.description && p.description.toLowerCase().includes(search));
      if (!matchSearch) return false;
    }

    if (area !== 'all' && !p.community.toLowerCase().includes(area.toLowerCase())) {
      return false;
    }

    if (beds !== 'all') {
      if (beds === '4+') {
        if (p.bedrooms < 4) return false;
      } else {
        if (p.bedrooms !== parseInt(beds)) return false;
      }
    }

    if (budget !== 'all') {
      const max = parseFloat(budget);
      if (p.price > max) return false;
    }

    return true;
  });

  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  else if (sort === 'roi-desc') filtered.sort((a, b) => b.roi - a.roi);

  if (filtered.length === 0) {
    grid.innerHTML = '';
    if (gridFull) gridFull.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  const cleanPhone = cleanWhatsAppPhone(AppState.agency.whatsapp);

  const cardsHtml = filtered.map(p => {
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      `Hello ${AppState.agency.name}, I am interested in ${p.title} (${p.community}) priced at ${formatAED(p.price)}. Please share the brochure.`
    )}`;

    return `
      <div class="pro-card overflow-hidden flex flex-col justify-between">
        
        <!-- Clean aspect-[16/9] Container with bottom gradient for 100% readable price -->
        <div class="aspect-[16/9] relative overflow-hidden bg-slate-100">
          <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover">
          <div class="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/20 to-transparent"></div>
          
          <!-- Badges -->
          <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span class="badge-muted-slate text-xs font-medium">
              ${p.community}
            </span>
            <span class="badge-muted-emerald text-xs font-medium tabular-nums">
              ${p.roi}% Net ROI
            </span>
          </div>

          <div class="absolute top-3 right-3">
            <span class="badge-muted-slate text-[11px] font-medium">
              ${p.handoverYear}
            </span>
          </div>

          <!-- Bottom Price Tag on Gradient -->
          <div class="absolute bottom-3 left-4 right-4 flex items-baseline justify-between text-white">
            <div class="font-bold text-lg tabular-nums tracking-tight drop-shadow-sm">
              ${formatAED(p.price)}
            </div>
            <span class="text-[11px] text-white/90 font-medium">${p.developer || ''}</span>
          </div>
        </div>

        <!-- Body Specs (p-5 generous padding) -->
        <div class="p-5 flex-1 flex flex-col justify-between space-y-3.5">
          <div>
            <h3 class="font-bold text-sm text-slate-900 hover:text-slate-700 transition cursor-pointer" 
                onclick="handleOpenPropDetailModal('${p.id}')">
              ${p.title}
            </h3>

            <div class="grid grid-cols-3 gap-2 py-2.5 border-y border-slate-100 my-2 text-xs text-slate-600">
              <div class="flex items-center space-x-1.5">
                <i data-lucide="bed" class="w-3.5 h-3.5 text-slate-400"></i>
                <span class="font-medium tabular-nums">${p.bedrooms === 0 ? 'Studio' : p.bedrooms + ' Beds'}</span>
              </div>
              <div class="flex items-center space-x-1.5">
                <i data-lucide="bath" class="w-3.5 h-3.5 text-slate-400"></i>
                <span class="font-medium tabular-nums">${p.bathrooms || p.bedrooms || 1} Baths</span>
              </div>
              <div class="flex items-center space-x-1.5">
                <i data-lucide="maximize" class="w-3.5 h-3.5 text-slate-400"></i>
                <span class="font-medium tabular-nums">${p.sizeSqFt} sq.ft</span>
              </div>
            </div>

            <!-- Clean 2-line truncated description -->
            <p class="text-xs text-slate-500 line-clamp-2 leading-relaxed">
              ${p.description || 'Verified luxury Dubai development with premium finishes.'}
            </p>

            <div class="mt-2 text-[11px] text-slate-700 font-medium flex items-center space-x-1">
              <span class="text-slate-400">Payment Plan:</span>
              <span class="truncate">${p.paymentPlan}</span>
            </div>
          </div>

          <!-- Bottom Card Buttons (Payment Calc & Book Viewing) -->
          <div class="space-y-2 pt-2 border-t border-slate-100">
            <div class="grid grid-cols-2 gap-2">
              <button onclick="handleOpenMortgageModal('${p.id}')" class="btn-secondary text-xs py-2 text-center font-medium">
                Payment Calc
              </button>
              <button onclick="handleOpenLeadModal('${p.id}')" class="btn-primary text-xs py-2 text-center font-medium">
                Book Viewing
              </button>
            </div>
            
            <div class="flex items-center space-x-2">
              <button onclick="handleOpenPropDetailModal('${p.id}')" class="w-full py-1 text-xs text-slate-500 hover:text-slate-900 text-center hover:bg-slate-50 rounded transition font-medium">
                View Full Specifications →
              </button>
              <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="p-1.5 rounded-lg bg-[#059669] text-white flex items-center justify-center flex-shrink-0 shadow-sm" title="Direct WhatsApp">
                <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.086s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824z"/>
                </svg>
              </a>
            </div>
            ${AppState.isAdmin ? `
              <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <button onclick="handleEditProperty('${p.id}')" class="py-1.5 px-2.5 rounded-lg text-[11px] font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center space-x-1 transition">
                  <i data-lucide="edit-3" class="w-3 h-3"></i>
                  <span>Edit Listing</span>
                </button>
                <button onclick="handleDeleteProperty('${p.id}')" class="py-1.5 px-2.5 rounded-lg text-[11px] font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 flex items-center justify-center space-x-1 transition">
                  <i data-lucide="trash-2" class="w-3 h-3"></i>
                  <span>Delete</span>
                </button>
              </div>
            ` : ''}
          </div>

        </div>

      </div>
    `;
  }).join('');

  grid.innerHTML = cardsHtml;
  if (gridFull) gridFull.innerHTML = cardsHtml;
  refreshIcons();
}

// ==========================================
// LEADS CRM
// ==========================================

function initCRM() {
  const filterSelect = document.getElementById('crm-filter-status');
  const exportBtn = document.getElementById('btn-export-leads-csv');
  const addLeadBtn = document.getElementById('btn-add-manual-lead');

  if (filterSelect) filterSelect.addEventListener('change', () => renderCRMLeads());
  if (exportBtn) exportBtn.addEventListener('click', () => exportLeadsToCSV());
  if (addLeadBtn) addLeadBtn.addEventListener('click', () => handleOpenLeadModal(null));
}

function renderCRMLeads() {
  const tbody = document.getElementById('crm-leads-tbody');
  const emptyState = document.getElementById('crm-empty-state');
  const filterStatus = document.getElementById('crm-filter-status')?.value || 'all';

  if (!tbody) return;

  const leads = AppState.leads;

  const statTotal = document.getElementById('crm-stat-total');
  const statNew = document.getElementById('crm-stat-new');
  const statViewings = document.getElementById('crm-stat-viewings');
  const statPipeline = document.getElementById('crm-stat-pipeline');

  const newCount = leads.filter(l => l.status === 'New').length;
  const viewingCount = leads.filter(l => l.status === 'Viewing Scheduled').length;

  if (statTotal) statTotal.textContent = leads.length;
  if (statNew) statNew.textContent = newCount;
  if (statViewings) statViewings.textContent = viewingCount;

  if (statPipeline) {
    let estTotal = leads.length * 4500000;
    statPipeline.textContent = (estTotal / 1000000).toFixed(1) + 'M AED';
  }

  const filtered = leads.filter(l => {
    if (filterStatus !== 'all' && l.status !== filterStatus) return false;
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  tbody.innerHTML = filtered.map(lead => {
    const cleanPhone = cleanWhatsAppPhone(lead.phone);
    const agency = AppState.agency;

    const waMessage = `Hello ${lead.name}, thank you for contacting ${agency.name} regarding ${lead.propertyInterested || 'our Dubai luxury properties'}. I would like to confirm your viewing schedule for ${lead.preferredDate || 'this week'}. Does this date work for you?`;
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMessage)}`;

    const statusBadgeClass = 
      lead.status === 'New' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
      lead.status === 'Viewing Scheduled' ? 'bg-purple-50 text-purple-800 border border-purple-200' :
      lead.status === 'Contacted' ? 'bg-blue-50 text-blue-800 border border-blue-200' : 
      'bg-slate-100 text-slate-800 border border-slate-200';

    return `
      <tr class="hover:bg-slate-50 transition">
        
        <!-- Client Details -->
        <td class="px-4 py-3">
          <div class="font-bold text-slate-900">${escapeHtml(lead.name)}</div>
          <div class="text-[11px] text-slate-500 mt-0.5 space-x-1.5 tabular-nums">
            <span>${escapeHtml(lead.phone)}</span>
            <span>•</span>
            <span>${escapeHtml(lead.email)}</span>
          </div>
          ${lead.notes ? `<div class="text-[10px] text-slate-400 italic mt-0.5 max-w-xs truncate">${escapeHtml(lead.notes)}</div>` : ''}
        </td>

        <!-- Property -->
        <td class="px-4 py-3">
          <div class="font-medium text-slate-800">${escapeHtml(lead.propertyInterested || 'General Portfolio')}</div>
        </td>

        <!-- Budget -->
        <td class="px-4 py-3 font-medium text-slate-700 tabular-nums">
          ${escapeHtml(lead.budget || 'Flexible')}
        </td>

        <!-- Viewing Date -->
        <td class="px-4 py-3 text-slate-600 font-medium tabular-nums">
          ${lead.preferredDate || 'Flexible'}
        </td>

        <!-- Status -->
        <td class="px-4 py-3">
          <select onchange="handleLeadStatusChange('${lead.id}', this.value)" 
                  class="text-xs px-2 py-0.5 rounded font-semibold focus:outline-none cursor-pointer ${statusBadgeClass}">
            <option value="New" ${lead.status === 'New' ? 'selected' : ''}>New</option>
            <option value="Contacted" ${lead.status === 'Contacted' ? 'selected' : ''}>Contacted</option>
            <option value="Viewing Scheduled" ${lead.status === 'Viewing Scheduled' ? 'selected' : ''}>Viewing Scheduled</option>
            <option value="Closed" ${lead.status === 'Closed' ? 'selected' : ''}>Closed</option>
          </select>
        </td>

        <!-- Actions -->
        <td class="px-4 py-3 text-right space-x-1.5">
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" 
             class="inline-flex items-center space-x-1 px-2.5 py-1 rounded text-xs font-semibold bg-[#059669] hover:bg-[#047857] text-white transition shadow-sm">
            <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.086s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824z"/>
            </svg>
            <span class="hidden sm:inline">WhatsApp</span>
          </a>

          <button onclick="handleDeleteLead('${lead.id}')" title="Delete Lead" class="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 transition">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </td>

      </tr>
    `;
  }).join('');
  refreshIcons();
}

function handleLeadStatusChange(leadId, newStatus) {
  const lead = AppState.leads.find(l => l.id === leadId);
  if (lead) {
    lead.status = newStatus;
    DubaiPropData.saveLeads(AppState.leads);
    showToast(`Status updated to "${newStatus}"`);
    renderCRMLeads();
  }
}

function handleDeleteLead(leadId) {
  if (!confirm('Are you sure you want to remove this lead?')) return;
  AppState.leads = AppState.leads.filter(l => l.id !== leadId);
  DubaiPropData.saveLeads(AppState.leads);
  showToast('Lead removed from CRM', 'info');
  applyAgencyBranding();
  renderCRMLeads();
}

function exportLeadsToCSV() {
  const leads = AppState.leads;
  if (!leads || leads.length === 0) {
    showToast('No leads available to export', 'warning');
    return;
  }

  const headers = ['Lead ID', 'Client Name', 'Phone / WhatsApp', 'Email', 'Property Interested', 'Budget', 'Viewing Date', 'Status', 'Notes', 'Created At'];
  const rows = leads.map(l => [
    `"${l.id}"`,
    `"${(l.name || '').replace(/"/g, '""')}"`,
    `"${(l.phone || '').replace(/"/g, '""')}"`,
    `"${(l.email || '').replace(/"/g, '""')}"`,
    `"${(l.propertyInterested || '').replace(/"/g, '""')}"`,
    `"${(l.budget || '').replace(/"/g, '""')}"`,
    `"${(l.preferredDate || '').replace(/"/g, '""')}"`,
    `"${(l.status || '').replace(/"/g, '""')}"`,
    `"${(l.notes || '').replace(/"/g, '""')}"`,
    `"${l.createdAt || ''}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const link = document.createElement('a');
  link.setAttribute('href', encodeURI(csvContent));
  const filenameDate = new Date().toISOString().split('T')[0];
  link.setAttribute('download', `DubaiProp-Leads-${AppState.agency.name.replace(/\s+/g, '_')}-${filenameDate}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast('Leads exported successfully to CSV');
}

// ==========================================
// LEAD CAPTURE & MODALS
// ==========================================

function initLeadCaptureModal() {
  const form = document.getElementById('form-lead-capture');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('lead-input-name').value.trim();
      const phone = document.getElementById('lead-input-phone').value.trim();
      const email = document.getElementById('lead-input-email').value.trim();
      const budget = document.getElementById('lead-input-budget').value;
      const date = document.getElementById('lead-input-date').value;
      const mortgageInterest = document.getElementById('lead-input-mortgage-interest').checked;
      const notes = document.getElementById('lead-input-notes').value.trim();
      const propTitle = document.getElementById('lead-prop-title').value;

      let fullNotes = notes;
      if (mortgageInterest) {
        fullNotes = (fullNotes ? fullNotes + ' | ' : '') + 'Client requested UAE Bank Mortgage Pre-Approval Consultation.';
      }

      const newLead = {
        id: `lead-${Date.now()}`,
        name,
        phone,
        email,
        budget,
        preferredDate: date || 'Flexible',
        propertyInterested: propTitle || 'General Portfolio',
        status: 'Viewing Scheduled',
        notes: fullNotes,
        createdAt: new Date().toISOString()
      };

      AppState.leads.unshift(newLead);
      DubaiPropData.saveLeads(AppState.leads);

      closeModal('modal-lead-capture');
      form.reset();

      applyAgencyBranding();
      renderCRMLeads();

      showToast(`Viewing scheduled for ${name}! Saved to CRM.`);
    });
  }
}

function handleOpenLeadModal(propertyId) {
  const prop = AppState.properties.find(p => p.id === propertyId);

  const titleInput = document.getElementById('lead-prop-title');
  const idInput = document.getElementById('lead-prop-id');
  const subtitle = document.getElementById('modal-lead-property-subtitle');

  if (prop) {
    if (titleInput) titleInput.value = `${prop.title} (${prop.community})`;
    if (idInput) idInput.value = prop.id;
    if (subtitle) subtitle.textContent = `${prop.title} — ${formatAED(prop.price)}`;
  } else {
    if (titleInput) titleInput.value = 'General Luxury Portfolio Inquiries';
    if (idInput) idInput.value = '';
    if (subtitle) subtitle.textContent = 'General VIP Buyer Consultation';
  }

  const dateInput = document.getElementById('lead-input-date');
  if (dateInput && !dateInput.value) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 3);
    dateInput.value = futureDate.toISOString().split('T')[0];
  }

  openModal('modal-lead-capture');
}

// ==========================================
// MORTGAGE CALCULATOR
// ==========================================

function initMortgageCalculator() {
  const sliderPrice = document.getElementById('calc-slider-price');
  const sliderDown = document.getElementById('calc-slider-down');
  const sliderTerm = document.getElementById('calc-slider-term');
  const sliderRate = document.getElementById('calc-slider-rate');
  const sliderRoi = document.getElementById('calc-slider-roi');

  const recalculate = () => updateMortgageCalculations();

  if (sliderPrice) sliderPrice.addEventListener('input', recalculate);
  if (sliderDown) sliderDown.addEventListener('input', recalculate);
  if (sliderTerm) sliderTerm.addEventListener('input', recalculate);
  if (sliderRate) sliderRate.addEventListener('input', recalculate);
  if (sliderRoi) sliderRoi.addEventListener('input', recalculate);

  const bookBtn = document.getElementById('calc-btn-book-this');
  if (bookBtn) {
    bookBtn.addEventListener('click', () => {
      closeModal('modal-mortgage-calc');
      const prop = AppState.selectedPropertyForCalc;
      handleOpenLeadModal(prop ? prop.id : null);
    });
  }

  const waQuoteBtn = document.getElementById('calc-btn-whatsapp-quote');
  if (waQuoteBtn) {
    waQuoteBtn.addEventListener('click', () => {
      const price = parseFloat(sliderPrice.value);
      const emiText = document.getElementById('calc-result-monthly-emi').textContent;
      const upfrontText = document.getElementById('calc-result-upfront').textContent;
      const propTitle = AppState.selectedPropertyForCalc ? AppState.selectedPropertyForCalc.title : 'Dubai Property';

      const cleanPhone = cleanWhatsAppPhone(AppState.agency.whatsapp);
      const text = `Hello ${AppState.agency.name}, I calculated a mortgage plan for "${propTitle}":\n• Purchase Price: ${formatAED(price)}\n• Estimated Monthly EMI: ${emiText}\n• Total Upfront Cash: ${upfrontText}\nPlease connect me with an advisor.`;
      
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`, '_blank');
    });
  }
}

function handleOpenMortgageModal(propertyId) {
  const prop = AppState.properties.find(p => p.id === propertyId);
  AppState.selectedPropertyForCalc = prop;

  const titleLabel = document.getElementById('calc-prop-title-label');
  const sliderPrice = document.getElementById('calc-slider-price');
  const sliderRoi = document.getElementById('calc-slider-roi');

  if (prop) {
    if (titleLabel) titleLabel.textContent = `${prop.title} — ${prop.community}`;
    if (sliderPrice) sliderPrice.value = prop.price;
    if (sliderRoi) sliderRoi.value = prop.roi || 8.0;
  } else {
    if (titleLabel) titleLabel.textContent = 'Custom Property Investment Plan';
  }

  updateMortgageCalculations();
  openModal('modal-mortgage-calc');
}

function updateMortgageCalculations() {
  const price = parseFloat(document.getElementById('calc-slider-price').value);
  const downPct = parseFloat(document.getElementById('calc-slider-down').value);
  const termYears = parseFloat(document.getElementById('calc-slider-term').value);
  const annualRate = parseFloat(document.getElementById('calc-slider-rate').value);
  const roiPct = parseFloat(document.getElementById('calc-slider-roi').value);

  document.getElementById('calc-val-price').textContent = formatAED(price);
  const downAmount = price * (downPct / 100);
  document.getElementById('calc-val-down').textContent = `${downPct}% (${formatAED(downAmount)})`;
  document.getElementById('calc-val-term').textContent = `${termYears} Years`;
  document.getElementById('calc-val-rate').textContent = `${annualRate}%`;
  document.getElementById('calc-val-roi').textContent = `${roiPct}% / year`;

  const loanPrincipal = price - downAmount;
  const monthlyRate = (annualRate / 100) / 12;
  const numPayments = termYears * 12;

  let monthlyEMI = 0;
  if (monthlyRate > 0) {
    monthlyEMI = loanPrincipal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
  } else {
    monthlyEMI = loanPrincipal / numPayments;
  }

  const dldFee = (price * 0.04) + 580;
  const agencyFee = (price * 0.02) * 1.05;
  const totalUpfront = downAmount + dldFee + agencyFee + 4000;

  const annualRental = price * (roiPct / 100);
  const monthlyRental = annualRental / 12;
  const netMonthlyCashFlow = monthlyRental - monthlyEMI;

  document.getElementById('calc-result-monthly-emi').textContent = `${Math.round(monthlyEMI).toLocaleString()} AED / mo`;
  document.getElementById('calc-result-loan-amount').textContent = formatAED(loanPrincipal);
  document.getElementById('calc-result-dld').textContent = formatAED(Math.round(dldFee));
  document.getElementById('calc-result-fees').textContent = formatAED(Math.round(agencyFee));
  document.getElementById('calc-result-upfront').textContent = formatAED(Math.round(totalUpfront));

  document.getElementById('calc-result-rental-income').textContent = `${formatAED(Math.round(annualRental))} / yr`;
  const cashFlowEl = document.getElementById('calc-result-net-cashflow');
  if (netMonthlyCashFlow >= 0) {
    cashFlowEl.className = 'font-bold text-emerald-800 tabular-nums';
    cashFlowEl.textContent = `+${Math.round(netMonthlyCashFlow).toLocaleString()} AED / mo (Positive Cashflow)`;
  } else {
    cashFlowEl.className = 'font-bold text-amber-800 tabular-nums';
    cashFlowEl.textContent = `${Math.round(netMonthlyCashFlow).toLocaleString()} AED / mo`;
  }
}

// ==========================================
// PROPERTY DETAIL MODAL
// ==========================================

function handleOpenPropDetailModal(propertyId) {
  const prop = AppState.properties.find(p => p.id === propertyId);
  if (!prop) return;

  const content = document.getElementById('prop-detail-content');
  if (!content) return;

  const cleanPhone = cleanWhatsAppPhone(AppState.agency.whatsapp);
  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Hello ${AppState.agency.name}, I would like to receive the full brochure and payment plan details for "${prop.title}" in ${prop.community}.`
  )}`;

  const amenitiesList = (prop.amenities || ['Luxury Finishing', 'Pool', 'Gym', 'Parking', 'Concierge']).map(a => `
    <span class="px-2.5 py-1 rounded bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium flex items-center space-x-1">
      <i data-lucide="check" class="w-3.5 h-3.5 text-slate-700"></i>
      <span>${escapeHtml(a)}</span>
    </span>
  `).join('');

  content.innerHTML = `
    <div>
      <div class="aspect-[16/9] rounded-xl overflow-hidden relative mb-4 bg-slate-100">
        <img src="${prop.image}" alt="${prop.title}" class="w-full h-full object-cover">
        <div class="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
        <div class="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
          <div>
            <span class="badge-muted-slate text-xs">${prop.community}</span>
            <h2 class="font-bold text-xl text-white mt-1.5">${prop.title}</h2>
          </div>
          <div class="font-bold text-xl text-white tabular-nums">
            ${formatAED(prop.price)}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
        <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
          <span class="text-slate-400 text-[11px] block font-medium">Bedrooms</span>
          <span class="font-bold text-slate-800 text-xs sm:text-sm mt-0.5 block tabular-nums">${prop.bedrooms === 0 ? 'Studio' : prop.bedrooms + ' Beds'}</span>
        </div>
        <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
          <span class="text-slate-400 text-[11px] block font-medium">Built-up Area</span>
          <span class="font-bold text-slate-800 text-xs sm:text-sm mt-0.5 block tabular-nums">${prop.sizeSqFt} sq.ft</span>
        </div>
        <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
          <span class="text-slate-400 text-[11px] block font-medium">Handover Date</span>
          <span class="font-bold text-emerald-700 text-xs sm:text-sm mt-0.5 block tabular-nums">${prop.handoverYear}</span>
        </div>
        <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
          <span class="text-slate-400 text-[11px] block font-medium">Expected ROI</span>
          <span class="font-bold text-slate-900 text-xs sm:text-sm mt-0.5 block tabular-nums">${prop.roi}% / year</span>
        </div>
      </div>

      <div class="space-y-2 mb-4">
        <h4 class="font-bold text-xs uppercase tracking-wider text-slate-500">Overview</h4>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
          ${prop.description || 'Exclusive prime residence crafted with highest European architectural standards.'}
        </p>
        <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
          <span class="text-slate-500">Developer: <strong class="text-slate-800">${prop.developer || 'Prime Dubai Developer'}</strong></span>
          <span class="text-slate-500">Payment Plan: <strong class="text-slate-900">${prop.paymentPlan}</strong></span>
        </div>
      </div>

      <div class="space-y-2 mb-5">
        <h4 class="font-bold text-xs uppercase tracking-wider text-slate-500">Key Amenities</h4>
        <div class="flex flex-wrap gap-1.5">
          ${amenitiesList}
        </div>
      </div>

      <div class="flex flex-col sm:flex-row items-center gap-2.5 pt-3 border-t border-slate-100">
        <button onclick="closeModal('modal-property-detail'); handleOpenLeadModal('${prop.id}')" class="btn-primary w-full sm:w-auto flex-1 py-2 text-xs font-bold flex items-center justify-center space-x-1.5">
          <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
          <span>Schedule Viewing</span>
        </button>

        <button onclick="closeModal('modal-property-detail'); handleOpenMortgageModal('${prop.id}')" class="btn-secondary w-full sm:w-auto flex-1 py-2 text-xs font-bold flex items-center justify-center space-x-1.5">
          <i data-lucide="calculator" class="w-3.5 h-3.5"></i>
          <span>Payment Calc</span>
        </button>

        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="w-full sm:w-auto px-4 py-2 rounded-lg bg-[#059669] text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-sm">
          <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.086s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824z"/>
          </svg>
          <span>WhatsApp Broker</span>
        </a>
      </div>
    </div>
  `;

  openModal('modal-property-detail');
}

// ==========================================
// GEMINI SETTINGS MODAL
// ==========================================

function initGeminiSettings() {
  const openBtn = document.getElementById('btn-open-gemini-modal');
  const keyInput = document.getElementById('input-gemini-key');
  const modelSelect = document.getElementById('select-gemini-model');
  const toggleVisBtn = document.getElementById('toggle-gemini-key-vis');
  const saveBtn = document.getElementById('btn-save-gemini-settings');
  const clearBtn = document.getElementById('btn-clear-gemini-key');
  const testBtn = document.getElementById('btn-test-gemini-key');

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      if (!AppState.isAdmin) {
        showToast('Agency Admin authentication required', 'warning');
        openAgencyLoginModal();
        return;
      }
      if (keyInput) keyInput.value = AppState.settings.geminiApiKey || '';
      if (modelSelect) modelSelect.value = AppState.settings.geminiModel || 'gemini-1.5-flash';
      openModal('modal-gemini-settings');
    });
  }

  if (toggleVisBtn && keyInput) {
    toggleVisBtn.addEventListener('click', () => {
      const current = keyInput.getAttribute('type');
      keyInput.setAttribute('type', current === 'password' ? 'text' : 'password');
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      AppState.settings.geminiApiKey = (keyInput.value || '').trim();
      AppState.settings.geminiModel = modelSelect.value || 'gemini-1.5-flash';
      DubaiPropData.saveSettings(AppState.settings);
      syncAIEngineIndicator();
      closeModal('modal-gemini-settings');
      showToast('AI Engine settings updated successfully');
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      AppState.settings.geminiApiKey = '';
      if (keyInput) keyInput.value = '';
      DubaiPropData.saveSettings(AppState.settings);
      syncAIEngineIndicator();
      showToast('Reverted to local matching engine', 'info');
    });
  }

  if (testBtn) {
    testBtn.addEventListener('click', async () => {
      const testKey = (keyInput.value || '').trim();
      const indicator = document.getElementById('gemini-test-indicator');
      const msg = document.getElementById('gemini-test-msg');

      if (!testKey) {
        if (msg) msg.textContent = 'Please enter a Gemini key to test.';
        return;
      }

      if (msg) msg.textContent = 'Testing connection...';
      if (indicator) indicator.className = 'w-2 h-2 rounded-full bg-amber-500 animate-pulse';

      try {
        const testUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${testKey}`;
        const res = await fetch(testUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "Respond: Connection verified." }] }]
          })
        });

        if (res.ok) {
          if (indicator) indicator.className = 'w-2 h-2 rounded-full bg-emerald-500';
          if (msg) msg.textContent = 'Connection Verified! Live AI ready.';
          showToast('Gemini API connection test passed!');
        } else {
          const err = await res.json();
          throw new Error(err.error?.message || 'Invalid key');
        }
      } catch (err) {
        if (indicator) indicator.className = 'w-2 h-2 rounded-full bg-rose-500';
        if (msg) msg.textContent = `Error: ${err.message}`;
        showToast(`API Key Test Failed: ${err.message}`, 'error');
      }
    });
  }
}

// ==========================================
// AGENCY SETUP & INVENTORY
// ==========================================

function initAgencySetup() {
  const profileForm = document.getElementById('form-agency-profile');
  const logoInput = document.getElementById('setup-logo-file');
  const resetBtn = document.getElementById('btn-reset-agency-settings');

  if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();

      AppState.agency.name = document.getElementById('agency-input-name').value.trim();
      AppState.agency.tagline = document.getElementById('agency-input-tagline').value.trim();
      AppState.agency.reraOrn = document.getElementById('agency-input-rera').value.trim();
      AppState.agency.brn = document.getElementById('agency-input-brn').value.trim();
      AppState.agency.whatsapp = document.getElementById('agency-input-whatsapp').value.trim();
      AppState.agency.phone = document.getElementById('agency-input-phone').value.trim();
      AppState.agency.email = document.getElementById('agency-input-email').value.trim();
      AppState.agency.website = document.getElementById('agency-input-website').value.trim();
      AppState.agency.address = document.getElementById('agency-input-address').value.trim();

      DubaiPropData.saveAgency(AppState.agency);
      applyAgencyBranding();
      renderPropertiesCatalog();
      renderCRMLeads();
      showToast('Agency profile updated');
    });
  }

  if (logoInput) {
    logoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        AppState.agency.logoBase64 = event.target.result;
        DubaiPropData.saveAgency(AppState.agency);
        applyAgencyBranding();
        showToast('Logo updated');
      };
      reader.readAsDataURL(file);
    });
  }

  const handleFullReset = () => {
    if (!confirm('Reset all branding, listings, and leads back to demo state?')) return;
    DubaiPropData.resetAllToDefaults();
    AppState.agency = DubaiPropData.getAgency();
    AppState.properties = DubaiPropData.getProperties();
    AppState.leads = DubaiPropData.getLeads();
    AppState.settings = DubaiPropData.getSettings();

    applyAgencyBranding();
    renderPropertiesCatalog();
    renderCRMLeads();
    showToast('Reset to defaults', 'info');
  };

  if (resetBtn) resetBtn.addEventListener('click', handleFullReset);

  initPropertyEditorModal();
  initBulkImportModal();
}

function initPropertyEditorModal() {
  const form = document.getElementById('form-property-editor');
  const openBtn = document.getElementById('btn-open-add-property-modal');
  const imageFileInput = document.getElementById('editor-image-file');

  if (openBtn) {
    openBtn.addEventListener('click', () => openAddPropertyModal());
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const id = document.getElementById('editor-prop-id').value || `prop-${Date.now()}`;
      const title = document.getElementById('editor-title').value.trim();
      const community = document.getElementById('editor-community').value;
      const price = parseFloat(document.getElementById('editor-price').value);
      const bedrooms = parseInt(document.getElementById('editor-bedrooms').value);
      const sizeSqFt = parseFloat(document.getElementById('editor-size').value);
      const handoverYear = document.getElementById('editor-handover').value.trim() || 'Ready to Move';
      const roi = parseFloat(document.getElementById('editor-roi').value) || 8.0;
      const developer = document.getElementById('editor-developer').value.trim() || 'Premier Developer';
      const paymentPlan = document.getElementById('editor-payment-plan').value.trim() || 'Cash / Mortgage';
      const description = document.getElementById('editor-description').value.trim();
      const amenitiesRaw = document.getElementById('editor-amenities').value.trim();
      const amenities = amenitiesRaw ? amenitiesRaw.split(',').map(s => s.trim()).filter(Boolean) : ['Pool', 'Gym', 'Parking'];
      const imageUrl = document.getElementById('editor-image-url').value.trim();

      const image = imageUrl || 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80';

      const newProperty = {
        id,
        title,
        community,
        price,
        bedrooms,
        bathrooms: Math.max(1, bedrooms),
        sizeSqFt,
        handoverYear,
        isReady: handoverYear.toLowerCase().includes('ready'),
        paymentPlan,
        roi,
        developer,
        image,
        description,
        amenities,
        type: bedrooms === 0 ? 'Studio' : bedrooms >= 4 ? 'Villa / Penthouse' : 'Apartment'
      };

      const existingIdx = AppState.properties.findIndex(p => p.id === id);
      if (existingIdx >= 0) {
        AppState.properties[existingIdx] = newProperty;
        showToast(`Updated "${title}"`);
      } else {
        AppState.properties.unshift(newProperty);
        showToast(`Added "${title}" to inventory`);
      }

      DubaiPropData.saveProperties(AppState.properties);
      closeModal('modal-add-property');
      form.reset();

      applyAgencyBranding();
      renderPropertiesCatalog();
    });
  }

  if (imageFileInput) {
    imageFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const urlInput = document.getElementById('editor-image-url');
        if (urlInput) urlInput.value = event.target.result;
        showToast('Image processed');
      };
      reader.readAsDataURL(file);
    });
  }
}

function openAddPropertyModal(propertyToEdit = null) {
  if (!AppState.isAdmin) {
    showToast('Agency Admin authentication required', 'warning');
    openAgencyLoginModal();
    return;
  }

  const form = document.getElementById('form-property-editor');
  if (form) form.reset();

  const titleModal = document.getElementById('modal-add-prop-title');

  if (propertyToEdit) {
    if (titleModal) titleModal.textContent = `Edit Property: ${propertyToEdit.title}`;
    document.getElementById('editor-prop-id').value = propertyToEdit.id;
    document.getElementById('editor-title').value = propertyToEdit.title;
    document.getElementById('editor-community').value = propertyToEdit.community;
    document.getElementById('editor-price').value = propertyToEdit.price;
    document.getElementById('editor-bedrooms').value = propertyToEdit.bedrooms;
    document.getElementById('editor-size').value = propertyToEdit.sizeSqFt;
    document.getElementById('editor-handover').value = propertyToEdit.handoverYear;
    document.getElementById('editor-roi').value = propertyToEdit.roi;
    document.getElementById('editor-developer').value = propertyToEdit.developer || '';
    document.getElementById('editor-payment-plan').value = propertyToEdit.paymentPlan;
    document.getElementById('editor-description').value = propertyToEdit.description || '';
    document.getElementById('editor-amenities').value = (propertyToEdit.amenities || []).join(', ');
    document.getElementById('editor-image-url').value = propertyToEdit.image || '';
  } else {
    if (titleModal) titleModal.textContent = 'Add Property Listing';
    document.getElementById('editor-prop-id').value = '';
  }

  openModal('modal-add-property');
}

function initBulkImportModal() {
  const openBtn = document.getElementById('btn-open-bulk-import');
  const sampleCsvBtn = document.getElementById('btn-download-sample-csv');
  const exportJsonBtn = document.getElementById('btn-export-props-json');
  const exportCsvBtn = document.getElementById('btn-export-props-csv');
  const fileInput = document.getElementById('bulk-import-file-input');
  const executeBtn = document.getElementById('btn-execute-bulk-import');
  const pasteArea = document.getElementById('bulk-import-paste-area');
  const replaceCheckbox = document.getElementById('bulk-import-replace-checkbox');

  if (openBtn) openBtn.addEventListener('click', () => openModal('modal-bulk-import'));

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        if (pasteArea) pasteArea.value = event.target.result;
      };
      reader.readAsText(file);
    });
  }

  if (executeBtn) {
    executeBtn.addEventListener('click', () => {
      const raw = pasteArea ? pasteArea.value.trim() : '';
      if (!raw) {
        showToast('Please provide CSV or JSON data', 'warning');
        return;
      }

      let parsedProps = [];

      if (raw.startsWith('[') || raw.startsWith('{')) {
        try {
          const parsed = JSON.parse(raw);
          parsedProps = Array.isArray(parsed) ? parsed : [parsed];
        } catch (e) {
          showToast(`Invalid JSON: ${e.message}`, 'error');
          return;
        }
      } else {
        try {
          parsedProps = parseCSVProperties(raw);
        } catch (e) {
          showToast(`CSV Error: ${e.message}`, 'error');
          return;
        }
      }

      if (parsedProps.length === 0) {
        showToast('No valid records found', 'warning');
        return;
      }

      const isReplace = replaceCheckbox && replaceCheckbox.checked;
      if (isReplace) {
        AppState.properties = parsedProps;
      } else {
        AppState.properties = [...parsedProps, ...AppState.properties];
      }

      DubaiPropData.saveProperties(AppState.properties);
      applyAgencyBranding();
      renderPropertiesCatalog();
      closeModal('modal-bulk-import');

      showToast(`Imported ${parsedProps.length} properties`);
    });
  }

  if (sampleCsvBtn) {
    sampleCsvBtn.addEventListener('click', () => {
      const sampleCsv = `Title,Community,Price,Bedrooms,SizeSqFt,HandoverYear,PaymentPlan,ROI,Developer,Image,Amenities
Marina Vista Royal,Dubai Marina,2850000,2,1380,2025 (Q4),60/40 Payment Plan,8.6,Select Group,https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80,"Infinity Pool, Yacht Berth, Gym"
Burj Views Sky Collection,Downtown Dubai,4200000,3,1850,Ready to Move,70/30 Post-Handover,7.9,Emaar Properties,https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=1200&q=80,"Burj Khalifa Sightlines, Concierge, Valet"
Palm Island Beach Villa,Palm Jumeirah,14500000,4,4200,2026 (Q2),50/50 Linked to Handover,9.0,Nakheel,https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80,"Private Beach, Sky Terrace, Smart Automation"`;

      const blob = new Blob([sampleCsv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'DubaiProp_Sample_Properties_Template.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('Sample CSV template downloaded');
    });
  }

  if (exportJsonBtn) {
    exportJsonBtn.addEventListener('click', () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(AppState.properties, null, 2));
      const a = document.createElement('a');
      a.href = dataStr;
      a.download = `DubaiProp_Inventory_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('Inventory exported as JSON');
    });
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      const headers = ['Title', 'Community', 'Price', 'Bedrooms', 'SizeSqFt', 'HandoverYear', 'PaymentPlan', 'ROI', 'Developer', 'Image'];
      const rows = AppState.properties.map(p => [
        `"${(p.title || '').replace(/"/g, '""')}"`,
        `"${(p.community || '').replace(/"/g, '""')}"`,
        p.price || 0,
        p.bedrooms || 0,
        p.sizeSqFt || 0,
        `"${(p.handoverYear || '').replace(/"/g, '""')}"`,
        `"${(p.paymentPlan || '').replace(/"/g, '""')}"`,
        p.roi || 0,
        `"${(p.developer || '').replace(/"/g, '""')}"`,
        `"${(p.image || '').replace(/"/g, '""')}"`
      ]);

      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const a = document.createElement('a');
      a.href = encodeURI(csvContent);
      a.download = `DubaiProp_Inventory_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('Inventory exported as CSV');
    });
  }
}

function parseCSVProperties(csvText) {
  const lines = csvText.trim().split(/\r\n|\n/).filter(Boolean);
  if (lines.length < 2) return [];

  const header = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase());
  const results = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === 0) continue;

    const rowObj = {};
    header.forEach((key, idx) => {
      rowObj[key] = values[idx] ? values[idx].trim() : '';
    });

    const title = rowObj['title'] || rowObj['name'] || `Dubai Luxury Unit ${i}`;
    const community = rowObj['community'] || rowObj['area'] || 'Dubai Marina';
    const price = parseFloat(rowObj['price']) || 2000000;
    const bedrooms = parseInt(rowObj['bedrooms'] || rowObj['beds']) || 2;
    const sizeSqFt = parseFloat(rowObj['sizesqft'] || rowObj['size']) || 1200;
    const handoverYear = rowObj['handoveryear'] || rowObj['handover'] || 'Ready to Move';
    const paymentPlan = rowObj['paymentplan'] || rowObj['plan'] || 'Cash / Mortgage';
    const roi = parseFloat(rowObj['roi']) || 8.0;
    const developer = rowObj['developer'] || 'Premier Developer';
    const image = rowObj['image'] || 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80';
    const amenities = rowObj['amenities'] ? rowObj['amenities'].split(',').map(s => s.trim()) : ['Pool', 'Gym', 'Parking'];

    results.push({
      id: `prop-import-${Date.now()}-${i}`,
      title,
      community,
      price,
      bedrooms,
      bathrooms: Math.max(1, bedrooms),
      sizeSqFt,
      handoverYear,
      isReady: handoverYear.toLowerCase().includes('ready'),
      paymentPlan,
      roi,
      developer,
      image,
      description: `Verified listing in ${community}. Investment opportunity with ${roi}% expected returns.`,
      amenities,
      type: bedrooms === 0 ? 'Studio' : bedrooms >= 4 ? 'Villa / Penthouse' : 'Apartment'
    });
  }

  return results;
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function handleEditProperty(propId) {
  if (!AppState.isAdmin) {
    showToast('Agency Admin authentication required', 'warning');
    openAgencyLoginModal();
    return;
  }
  const prop = AppState.properties.find(p => p.id === propId);
  if (prop) openAddPropertyModal(prop);
}

function handleDeleteProperty(propId) {
  if (!AppState.isAdmin) {
    showToast('Agency Admin authentication required', 'warning');
    openAgencyLoginModal();
    return;
  }
  const prop = AppState.properties.find(p => p.id === propId);
  if (!prop) return;

  if (!confirm(`Delete "${prop.title}" from verified inventory?`)) return;
  AppState.properties = AppState.properties.filter(p => p.id !== propId);
  DubaiPropData.saveProperties(AppState.properties);
  applyAgencyBranding();
  renderPropertiesCatalog();
  showToast(`Removed "${prop.title}" from inventory`, 'info');
}

// ==========================================
// ROLE-BASED ACCESS CONTROL & ADMIN SECURITY
// ==========================================

function applyRoleBasedUI() {
  const isAdmin = Boolean(AppState.isAdmin);

  document.querySelectorAll('.admin-only').forEach(el => {
    if (isAdmin) {
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  });

  const loginBtn = document.getElementById('btn-open-agency-login');
  const logoutBtn = document.getElementById('btn-agency-logout');
  if (loginBtn) loginBtn.classList.toggle('hidden', isAdmin);
  if (logoutBtn) logoutBtn.classList.toggle('hidden', !isAdmin);

  const invLabel = document.getElementById('nav-inventory-label');
  const mobileInvLabel = document.getElementById('mobile-nav-inventory-label');
  const labelText = isAdmin ? 'Inventory Manager' : 'Properties';
  if (invLabel) invLabel.textContent = labelText;
  if (mobileInvLabel) mobileInvLabel.textContent = labelText;

  if (!isAdmin && (AppState.activeTab === 'tab-crm' || AppState.activeTab === 'tab-agency')) {
    switchTab('tab-chat');
  } else {
    renderPropertiesCatalog();
  }

  refreshIcons();
}

function openAgencyLoginModal() {
  const form = document.getElementById('form-agency-login');
  const input = document.getElementById('input-agency-pin');
  const errorMsg = document.getElementById('login-error-msg');
  if (form) form.reset();
  if (errorMsg) errorMsg.classList.add('hidden');
  if (input) input.setAttribute('type', 'password');
  const toggleBtn = document.querySelector('.btn-toggle-pw[data-target="input-agency-pin"]');
  if (toggleBtn) toggleBtn.innerHTML = '<i data-lucide="eye" class="w-4 h-4"></i>';
  openModal('modal-agency-login');
  setTimeout(() => {
    if (input) input.focus();
  }, 50);
}

function updatePasswordStrengthUI(password) {
  const bar = document.getElementById('pw-strength-bar');
  const label = document.getElementById('pw-strength-text');
  const criteriaList = document.getElementById('pw-criteria-list');

  if (!bar || !label) return;

  if (!password) {
    bar.style.width = '0%';
    bar.className = 'h-full w-0 transition-all duration-300 bg-slate-300';
    label.textContent = 'Strength';
    label.className = 'text-[10px] text-slate-400 font-medium';
    if (criteriaList) {
      criteriaList.querySelectorAll('[data-rule]').forEach(badge => {
        badge.className = 'px-1.5 py-0.5 rounded bg-slate-100 text-slate-500';
      });
    }
    return;
  }

  const validation = DubaiPropData.validateStrongPassword(password);
  const pct = Math.round((validation.score / 5) * 100);
  bar.style.width = `${pct}%`;

  if (validation.score <= 2) {
    bar.className = 'h-full transition-all duration-300 bg-rose-500';
    label.textContent = 'Weak';
    label.className = 'text-[10px] text-rose-600 font-semibold';
  } else if (validation.score <= 4) {
    bar.className = 'h-full transition-all duration-300 bg-amber-500';
    label.textContent = 'Moderate';
    label.className = 'text-[10px] text-amber-600 font-semibold';
  } else {
    bar.className = 'h-full transition-all duration-300 bg-emerald-600';
    label.textContent = 'Strong';
    label.className = 'text-[10px] text-emerald-700 font-semibold';
  }

  if (criteriaList && validation.checks) {
    criteriaList.querySelectorAll('[data-rule]').forEach(badge => {
      const rule = badge.getAttribute('data-rule');
      if (validation.checks[rule]) {
        badge.className = 'px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium';
      } else {
        badge.className = 'px-1.5 py-0.5 rounded bg-slate-100 text-slate-500';
      }
    });
  }
}

function initAgencyAuthAndSecurity() {
  const openLoginBtn = document.getElementById('btn-open-agency-login');
  const logoutBtn = document.getElementById('btn-agency-logout');
  const cancelLoginBtn = document.getElementById('btn-cancel-agency-login');
  const loginForm = document.getElementById('form-agency-login');
  const loginInput = document.getElementById('input-agency-pin');
  const loginError = document.getElementById('login-error-msg');

  const changePwForm = document.getElementById('form-change-admin-password');
  const currentPwInput = document.getElementById('input-current-password');
  const newPwInput = document.getElementById('input-new-password');
  const confirmPwInput = document.getElementById('input-confirm-password');

  if (openLoginBtn) {
    openLoginBtn.addEventListener('click', () => openAgencyLoginModal());
  }

  if (cancelLoginBtn) {
    cancelLoginBtn.addEventListener('click', () => closeModal('modal-agency-login'));
  }

  // Toggle password visibility buttons across login & security forms
  document.querySelectorAll('.btn-toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const targetInput = document.getElementById(targetId);
      if (!targetInput) return;
      const isPassword = targetInput.getAttribute('type') === 'password';
      targetInput.setAttribute('type', isPassword ? 'text' : 'password');
      btn.innerHTML = isPassword
        ? '<i data-lucide="eye-off" class="w-3.5 h-3.5"></i>'
        : '<i data-lucide="eye" class="w-3.5 h-3.5"></i>';
      refreshIcons();
    });
  });

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = (loginInput?.value || '').trim();

      if (DubaiPropData.verifyAdminPassword(entered)) {
        DubaiPropData.setAdminAuthenticated(true);
        AppState.isAdmin = true;
        if (loginError) loginError.classList.add('hidden');
        loginForm.reset();
        closeModal('modal-agency-login');

        applyRoleBasedUI();
        renderCRMLeads();
        applyAgencyBranding();
        showToast('Admin Mode Unlocked');
      } else {
        if (loginError) loginError.classList.remove('hidden');
        if (loginInput) {
          loginInput.focus();
          loginInput.select();
        }
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      DubaiPropData.setAdminAuthenticated(false);
      AppState.isAdmin = false;
      applyRoleBasedUI();
      showToast('Switched to Public Client View', 'info');
    });
  }

  if (newPwInput) {
    newPwInput.addEventListener('input', (e) => {
      updatePasswordStrengthUI(e.target.value);
    });
  }

  if (changePwForm) {
    changePwForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!AppState.isAdmin) {
        showToast('Admin session required', 'error');
        return;
      }

      const currentVal = (currentPwInput?.value || '').trim();
      const newVal = (newPwInput?.value || '').trim();
      const confirmVal = (confirmPwInput?.value || '').trim();

      if (!DubaiPropData.verifyAdminPassword(currentVal)) {
        showToast('Current admin password is incorrect', 'error');
        if (currentPwInput) currentPwInput.focus();
        return;
      }

      const strength = DubaiPropData.validateStrongPassword(newVal);
      if (!strength.valid) {
        showToast(strength.message, 'warning');
        if (newPwInput) newPwInput.focus();
        return;
      }

      if (newVal !== confirmVal) {
        showToast('New password and confirmation do not match', 'error');
        if (confirmPwInput) confirmPwInput.focus();
        return;
      }

      DubaiPropData.setAdminPassword(newVal);
      changePwForm.reset();
      updatePasswordStrengthUI('');
      showToast('Admin password updated successfully');
    });
  }
}

// Expose handlers
window.handleOpenMortgageModal = handleOpenMortgageModal;
window.handleOpenLeadModal = handleOpenLeadModal;
window.handleOpenPropDetailModal = handleOpenPropDetailModal;
window.handleLeadStatusChange = handleLeadStatusChange;
window.handleDeleteLead = handleDeleteLead;
window.handleEditProperty = handleEditProperty;
window.handleDeleteProperty = handleDeleteProperty;
window.closeModal = closeModal;
window.openModal = openModal;
window.openAddPropertyModal = openAddPropertyModal;

document.addEventListener('DOMContentLoaded', () => {
  applyAgencyBranding();
  initTabNavigation();
  initModalClosers();
  initChatInterface();
  initPropertiesCatalog();
  initCRM();
  renderCRMLeads();
  initLeadCaptureModal();
  initMortgageCalculator();
  initGeminiSettings();
  initAgencySetup();
  initAgencyAuthAndSecurity();
  applyRoleBasedUI();

  refreshIcons();
  console.log('DubaiProp AI Portal Initialized.');
});
