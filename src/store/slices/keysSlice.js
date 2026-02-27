import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

export const fetchKeyStats = createAsyncThunk(
  "keys/fetchKeyStats",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/admin/keys/stats");
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load key stats",
      );
    }
  },
);

export const fetchKeys = createAsyncThunk(
  "keys/fetchKeys",
  async (
    { page = 1, limit = 20, status = "", game = "" } = {},
    { rejectWithValue },
  ) => {
    try {
      const params = new URLSearchParams({ page, limit });
      if (status) params.append("status", status);
      if (game) params.append("game", game);
      const res = await api.get(`/admin/keys?${params}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load keys",
      );
    }
  },
);

export const createKeys = createAsyncThunk(
  "keys/createKeys",
  async (keyData, { rejectWithValue }) => {
    try {
      const res = await api.post("/admin/keys", keyData);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create keys",
      );
    }
  },
);

export const updateKey = createAsyncThunk(
  "keys/updateKey",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/admin/keys/${id}`, data);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update key",
      );
    }
  },
);

export const deleteKey = createAsyncThunk(
  "keys/deleteKey",
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.delete(`/admin/keys/${id}`);
      return { ...res.data, id };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete key",
      );
    }
  },
);

const keysSlice = createSlice({
  name: "keys",
  initialState: {
    keys: [],
    stats: null,
    pagination: null,
    isLoading: false,
    statsLoading: false,
    error: null,
  },
  reducers: {
    clearKeysError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchKeyStats.pending, (state) => {
        state.statsLoading = true;
      })
      .addCase(fetchKeyStats.fulfilled, (state, action) => {
        state.statsLoading = false;
        state.stats = action.payload.stats;
      })
      .addCase(fetchKeyStats.rejected, (state) => {
        state.statsLoading = false;
      })
      .addCase(fetchKeys.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchKeys.fulfilled, (state, action) => {
        state.isLoading = false;
        state.keys = action.payload.keys;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchKeys.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createKeys.fulfilled, (state) => {
        /* will refetch */
      })
      .addCase(deleteKey.fulfilled, (state, action) => {
        state.keys = state.keys.filter((k) => k._id !== action.payload.id);
      });
  },
});

export const { clearKeysError } = keysSlice.actions;
export default keysSlice.reducer;
