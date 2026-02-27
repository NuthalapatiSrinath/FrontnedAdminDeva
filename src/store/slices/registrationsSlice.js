import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

export const fetchRegistrations = createAsyncThunk(
  "registrations/fetchRegistrations",
  async (
    { page = 1, limit = 20, game = "", status = "" } = {},
    { rejectWithValue },
  ) => {
    try {
      const params = new URLSearchParams({ page, limit });
      if (game) params.append("game", game);
      if (status) params.append("status", status);
      const res = await api.get(`/admin/registrations?${params}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load registrations",
      );
    }
  },
);

export const revokeRegistration = createAsyncThunk(
  "registrations/revokeRegistration",
  async (registrationId, { rejectWithValue }) => {
    try {
      const res = await api.put(
        `/admin/registrations/${registrationId}/revoke`,
      );
      return { ...res.data, registrationId };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to revoke registration",
      );
    }
  },
);

const registrationsSlice = createSlice({
  name: "registrations",
  initialState: {
    registrations: [],
    pagination: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    clearRegistrationsError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRegistrations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchRegistrations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.registrations = action.payload.registrations;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchRegistrations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(revokeRegistration.fulfilled, (state, action) => {
        const id = action.payload.registrationId;
        const idx = state.registrations.findIndex((r) => r.id === id);
        if (idx !== -1) state.registrations[idx].status = "revoked";
      });
  },
});

export const { clearRegistrationsError } = registrationsSlice.actions;
export default registrationsSlice.reducer;
