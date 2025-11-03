
const STORAGE_KEY = "candidates";

export class CandidateService {
  constructor() {
    this._items = this._loadFromStorage() || [];
  }
 
  initialize(defaultItems = []) {
    if (!this._items || this._items.length === 0) {
      this._items = defaultItems.map(item => this._normalize(item));
      this._saveToStorage();
    }
    return this._items.slice();
  }

  // get all (return a copy)
  getAll() {
    return this._items.slice();
  }

  // get by id
  getById(id) {
    return this._items.find(i => i.CandidateID === id) || null;
  }

  // add new candidate (auto-generate CandidateID)
  add(item) {
  const normalized = this._normalize(item);
  normalized.CandidateID = this._generateId(); 
  const now = new Date().toISOString();
  normalized.createdAt = now;
  normalized.updatedAt = now;
  this._items.unshift(normalized);
  this._saveToStorage();
  return normalized;
}

  // update by id (partial update allowed)
  update(id, patch) {
    const idx = this._items.findIndex(i => i.CandidateID === id);
    if (idx === -1) return null;
    this._items[idx] = {
      ...this._items[idx],
      ...patch,
      updatedAt: new Date().toISOString()
    };
    this._saveToStorage();
    console.debug('[CandidateService] _saveToStorage -> localStorage updated, key=', STORAGE_KEY, 'count=', this._items.length);
    return this._items[idx];
  }

  // remove by id
  remove(id) {
    const idx = this._items.findIndex(i => i.CandidateID === id);
    if (idx === -1) return false;
    this._items.splice(idx, 1);
    this._saveToStorage();
    return true;
  }

  // clear storage 
  clear() {
    this._items = [];
    localStorage.removeItem(STORAGE_KEY);
  }

  // --- internal helpers ---
  _generateId() {
    const maxId = this._items.reduce((m, it) => Math.max(m, Number(it.CandidateID || 0)), 0);
    return maxId + 1;
  }

  _normalize(item = {}) {
    return {
      CandidateID: item.CandidateID ?? null,
      CandidateName: item.CandidateName ?? "",
      Email: item.Email ?? "",
      Mobile: item.Mobile ?? "",
      JobPositionName: item.JobPositionName ?? "",
      RecruitmentName: item.RecruitmentName ?? "",
      OfferStatus: item.OfferStatus ?? 0, 
      ApplyDate: item.ApplyDate ?? null,
      AttractivePersonnel: item.AttractivePersonnel ?? "",
      AreaName: item.AreaName ?? "",
      createdAt: item.createdAt ?? null,
      updatedAt: item.updatedAt ?? null
    };
  }

  _loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      console.error("Failed to parse candidates from storage:", e);
      return [];
    }
  }

  _saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._items));
    } catch (e) {
      console.error("Failed to save candidates to storage:", e);
    }
  }
}
