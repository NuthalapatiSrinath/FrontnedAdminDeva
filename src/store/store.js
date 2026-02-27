import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import themeReducer from "./slices/themeSlice";
import usersReducer from "./slices/usersSlice";
import keysReducer from "./slices/keysSlice";
import registrationsReducer from "./slices/registrationsSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
    users: usersReducer,
    keys: keysReducer,
    registrations: registrationsReducer,
  },
});

export default store;
