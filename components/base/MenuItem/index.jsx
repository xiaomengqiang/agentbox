import React, { useState, useRef, useEffect } from "react";
import "./index.css";
import Checkbox from "../Checkbox/index.jsx";

const DEFAULT_ICON = "../assets/icons/sidebar/new-chat.svg";
const MORE_ICON = "../assets/icons/sidebar/more.svg";
const NEW_CHAT_ICON = "../assets/icons/sidebar/new-chat.svg";
const COLLAPSED_ICON = "../assets/icons/function/arrow-right.svg";
const EXPANDED_ICON = "../assets/icons/function/arrow-down.svg";

// Inline masks keep local file previews independent of file-origin SVG requests.
const MENU_ICON_ASSETS = {"../assets/icons/sidebar/new-chat.svg":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik03Ljk5ODA1IDE0LjAxNjZDNy4xNDY5NiAxNC4wMTY2IDYuMzM1MzUgMTMuODQ3MSA1LjU5NTM1IDEzLjU0QzUuMjEyMjkgMTMuMzgxIDQuODQ4NDEgMTMuMTg1MiA0LjUwODEyIDEyLjk1N0M0LjE2NzgyIDEyLjcyODcgMi40MjgwNSAxMy44OTExIDIuMTM5MzMgMTMuNjAyNEMxLjg1MDYyIDEzLjMxMzcgMy4wMTI5OSAxMS41NzM5IDIuNzg0NzQgMTEuMjMzNkMyLjU1NjQ4IDEwLjg5MzMgMi4zNjA2NyAxMC41Mjk0IDIuMjAxNzEgMTAuMTQ2M0MxLjg5NDYzIDkuNDA2MzUgMS43MjUxIDguNTk0NzQgMS43MjUxIDcuNzQzNjVDMS43MjUxIDQuMjc5MiA0LjUzMzU5IDEuNDcwNyA3Ljk5ODA1IDEuNDcwN0MxMS40NjI1IDEuNDcwNyAxNC4yNzEgNC4yNzkyIDE0LjI3MSA3Ljc0MzY1QzE0LjI3MSAxMS4yMDgxIDExLjQ2MjUgMTQuMDE2NiA3Ljk5ODA1IDE0LjAxNjZaIiBzdHJva2U9ImJsYWNrIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPHBhdGggZD0iTTUuNzkyOTcgNy43NDIzOEgxMC4yMDc0TTcuOTk3NDQgNS41MzUxNlY5Ljk0OTYxIiBzdHJva2U9ImJsYWNrIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9zdmc+Cg==","../assets/icons/sidebar/plugin.svg":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPG1hc2sgaWQ9Im1hc2swXzIwMTdfNTI2IiBzdHlsZT0ibWFzay10eXBlOmx1bWluYW5jZSIgbWFza1VuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeD0iMCIgeT0iMCIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2Ij4KPHBhdGggZD0iTTE1LjY4MDMgMC4zMjAzMTJIMC4zMjAzMTJWMTUuNjgwM0gxNS42ODAzVjAuMzIwMzEyWiIgZmlsbD0id2hpdGUiLz4KPC9tYXNrPgo8ZyBtYXNrPSJ1cmwoI21hc2swXzIwMTdfNTI2KSI+CjxwYXRoIGQ9Ik0zLjE1MDE4IDMuMzA5ODRDMi4zNTYxNyAzLjMwOTg0IDEuNzEwNDUgMy45NTI0NyAxLjcxMDQ1IDQuNzQ2NDhWNy4wOTc2M0MyLjcwMjIgNy4wOTc2MyAzLjUwODU3IDcuOTA0MDEgMy41MDg1NyA4Ljg5ODg1QzMuNTA4NTcgOS44OTA1OSAyLjcwMjIgMTAuNjk3IDEuNzEwNDUgMTAuNjk3VjEzLjA0ODFDMS43MTA0NSAxMy44NDIxIDIuMzU2MTcgMTQuNDg3OSAzLjE1MDE4IDE0LjQ4NzlINS41MDEzM0M1LjUwMTMzIDEzLjQ5MyA2LjMwNzcxIDEyLjY4NjYgNy4yOTk0NiAxMi42ODY2QzguMjkxMiAxMi42ODY2IDkuMDk3NTggMTMuNDkzIDkuMDk3NTggMTQuNDg0OEwxMS40NDg3IDE0LjQ4NzlDMTIuMjQyNyAxNC40ODc5IDEyLjg4ODUgMTMuODQyMSAxMi44ODg1IDEzLjA0ODFWMTAuNjk3QzEzLjg4MDIgMTAuNjk3IDE0LjY4NjYgOS44OTA1OSAxNC42ODY2IDguODk4ODVDMTQuNjg2NiA3LjkwNDAxIDEzLjg4MDIgNy4wOTc2MyAxMi44ODg1IDcuMDk3NjNWNC43NDY0OEMxMi44ODg1IDMuOTUyNDcgMTIuMjQyNyAzLjMwOTg0IDExLjQ0ODcgMy4zMDk4NEg5LjA5NzU4QzkuMDk3NTggMi4zMTUgOC4yOTEyIDEuNTExNzIgNy4yOTk0NiAxLjUxMTcyQzYuMzA3NzEgMS41MTE3MiA1LjUwMTMzIDIuMzE1IDUuNTAxMzMgMy4zMDk4NEgzLjE1MDE4WiIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L2c+Cjwvc3ZnPgo=","../assets/icons/sidebar/folder-open.svg":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPG1hc2sgaWQ9Im1hc2swXzIwOTdfMTcyIiBzdHlsZT0ibWFzay10eXBlOmx1bWluYW5jZSIgbWFza1VuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeD0iMCIgeT0iMCIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2Ij4KPHBhdGggZD0iTTE2IDBIMFYxNkgxNlYwWiIgZmlsbD0id2hpdGUiLz4KPC9tYXNrPgo8ZyBtYXNrPSJ1cmwoI21hc2swXzIwOTdfMTcyKSI+CjxwYXRoIGQ9Ik0xMi4xMjc5IDEzLjMwNzNIMy4xMzAzOUMyLjE1Mjc5IDEzLjMwNzMgMS4zNjA0IDEyLjUxNDkgMS4zNjA0IDExLjUzNzNWNS4wNDczNEMxLjM2MDQgNC4wNjk4IDIuMTUyNzkgMy4yNzczNCAzLjEzMDM5IDMuMjc3MzRINC44NDM0OUM0Ljk4MTA5IDMuMjc3MzQgNS4xMTY3OSAzLjMwOTQzIDUuMjM5NzkgMy4zNzEwNUw3Ljg3MjcgNC42ODk4MkM3Ljk1NDIgNC43MzExNyA4LjA0NDMgNC43NTI1NSA4LjEzNTcgNC43NTI3TDEyLjEyNzkgNC43NTI0OUMxMi45MDEzIDQuNzUyNDkgMTMuNDIxMyA1LjA0ODIxIDEzLjY4NzggNS42Mzk2NCIgc3Ryb2tlPSIjMTkxOTE5IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xMy41MTEzIDYuODIwMzFDMTQuMTYyOSA2LjgyMDMxIDE0LjY5MTMgNy4zNDg2MiAxNC42OTEzIDguMDAwMzFDMTQuNjkxMyA4LjA3MjY4IDE0LjY4NDYgOC4xNDQ4OSAxNC42NzE0IDguMjE2MDRMMTMuOTAzNCAxMi4zNDZDMTMuNzk5NSAxMi45MDUgMTMuMzExOCAxMy4zMTAzIDEyLjc0MzMgMTMuMzEwM0gyLjkyODA5QzIuMjc2MzkgMTMuMzEwMyAxLjc0ODA5IDEyLjc4MiAxLjc0ODA5IDEyLjEzMDNDMS43NDgwOSAxMi4wNTc5IDEuNzU0NjkgMTEuOTg1NyAxLjc2Nzg5IDExLjkxNDZMMi41MzU5IDcuNzg0NTlDMi42Mzk4IDcuMjI1NjcgMy4xMjc0OSA2LjgyMDMxIDMuNjk1OTkgNi44MjAzMUgxMy41MTEzWiIgc3Ryb2tlPSIjMTkxOTE5IiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+CjwvZz4KPC9zdmc+Cg==","../assets/icons/sidebar/more.svg":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMS40NCAxLjQ0KSBzY2FsZSgwLjgyKSIgY2xpcC1wYXRoPSJ1cmwoI2NsaXAwXzIwMTdfNTQxKSI+CjxwYXRoIGQ9Ik0xLjY2NjUgOUMyLjIxODc5IDkgMi42NjY1IDguNTUyMjggMi42NjY1IDhDMi42NjY1IDcuNDQ3NzIgMi4yMTg3OSA3IDEuNjY2NSA3QzEuMTE0MjIgNyAwLjY2NjUwNCA3LjQ0NzcyIDAuNjY2NTA0IDhDMC42NjY1MDQgOC41NTIyOCAxLjExNDIyIDkgMS42NjY1IDlaIiBmaWxsPSJibGFjayIvPgo8cGF0aCBkPSJNOCA5QzguNTUyMjggOSA5IDguNTUyMjggOSA4QzkgNy40NDc3MiA4LjU1MjI4IDcgOCA3QzcuNDQ3NzIgNyA3IDcuNDQ3NzIgNyA4QzcgOC41NTIyOCA3LjQ0NzcyIDkgOCA5WiIgZmlsbD0iYmxhY2siLz4KPHBhdGggZD0iTTE0LjMzMzUgOUMxNC44ODU4IDkgMTUuMzMzNSA4LjU1MjI4IDE1LjMzMzUgOEMxNS4zMzM1IDcuNDQ3NzIgMTQuODg1OCA3IDE0LjMzMzUgN0MxMy43ODEyIDcgMTMuMzMzNSA3LjQ0NzcyIDEzLjMzMzUgOEMxMy4zMzM1IDguNTUyMjggMTMuNzgxMiA5IDE0LjMzMzUgOVoiIGZpbGw9ImJsYWNrIi8+CjwvZz4KPGRlZnM+CjxjbGlwUGF0aCBpZD0iY2xpcDBfMjAxN181NDEiPgo8cmVjdCB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIGZpbGw9IndoaXRlIi8+CjwvY2xpcFBhdGg+CjwvZGVmcz4KPC9zdmc+Cg==","../assets/icons/sidebar/folder-close.svg":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPG1hc2sgaWQ9Im1hc2swXzIwNzNfMTMzNCIgc3R5bGU9Im1hc2stdHlwZTpsdW1pbmFuY2UiIG1hc2tVbml0cz0idXNlclNwYWNlT25Vc2UiIHg9IjAiIHk9IjAiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiI+CjxwYXRoIGQ9Ik0xNiAwSDBWMTZIMTZWMFoiIGZpbGw9IndoaXRlIi8+CjwvbWFzaz4KPGcgbWFzaz0idXJsKCNtYXNrMF8yMDczXzEzMzQpIj4KPG1hc2sgaWQ9Im1hc2sxXzIwNzNfMTMzNCIgc3R5bGU9Im1hc2stdHlwZTpsdW1pbmFuY2UiIG1hc2tVbml0cz0idXNlclNwYWNlT25Vc2UiIHg9IjAiIHk9IjAiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiI+CjxwYXRoIGQ9Ik0xNS4wODIgMC45MTc5NjlIMC45MTc5NjlWMTUuMDgySDE1LjA4MlYwLjkxNzk2OVoiIGZpbGw9IndoaXRlIi8+CjwvbWFzaz4KPGcgbWFzaz0idXJsKCNtYXNrMV8yMDczXzEzMzQpIj4KPG1hc2sgaWQ9Im1hc2syXzIwNzNfMTMzNCIgc3R5bGU9Im1hc2stdHlwZTpsdW1pbmFuY2UiIG1hc2tVbml0cz0idXNlclNwYWNlT25Vc2UiIHg9IjAiIHk9IjAiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiI+CjxwYXRoIGQ9Ik0xNS4wODIgMC45MTc5NjlIMC45MTc5NjlWMTUuMDgySDE1LjA4MlYwLjkxNzk2OVoiIGZpbGw9IndoaXRlIi8+CjwvbWFzaz4KPGcgbWFzaz0idXJsKCNtYXNrMl8yMDczXzEzMzQpIj4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xMi43MjE1IDQuMzcwODdDMTMuNjk4MiA0LjM3MDg3IDE0LjQ5MiA1LjE1ODc1IDE0LjQ5MiA2LjE0MTM4VjExLjU0MDJDMTQuNDkyIDEyLjUxNjkgMTMuNjk4MiAxMy4zMTA3IDEyLjcyMTUgMTMuMzEwN0gzLjI3ODgxQzIuMjk5MTMgMTMuMzEwNyAxLjUwODMgMTIuNTE2OSAxLjUwODMgMTEuNTQwMlY0LjE2MzA5QzEuNTA4MyAzLjE4MDQ1IDIuMjk5MTMgMi4zOTI1OCAzLjI3ODgxIDIuMzkyNThINC4yMzM3QzQuMzkxNTkgMi4zOTI1OCA0LjU0NzIzIDIuNDI5OTYgNC42ODc5IDIuNTAxNjhMOC4xNDAyNyA0LjI2MTc3QzguMjgwOTMgNC4zMzM0OSA4LjQzNjU4IDQuMzcwODcgOC41OTQ0NyA0LjM3MDg3SDEyLjcyMTVaIiBzdHJva2U9ImJsYWNrIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9nPgo8L2c+CjwvZz4KPC9zdmc+Cg==","../assets/icons/sidebar/scheduled-task.svg":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTcuOTk5NzEgMTUuMTc5MUMxMS40MDA2IDE1LjE3OTEgMTQuMTU3NiAxMi40MjIxIDE0LjE1NzYgOS4wMjEyQzE0LjE1NzYgNS42MjAyNyAxMS40MDA2IDIuODYzMjggNy45OTk3MSAyLjg2MzI4QzQuNTk4NzkgMi44NjMyOCAxLjg0MTggNS42MjAyNyAxLjg0MTggOS4wMjEyQzEuODQxOCAxMi40MjIxIDQuNTk4NzkgMTUuMTc5MSA3Ljk5OTcxIDE1LjE3OTFaIiBzdHJva2U9ImJsYWNrIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPHBhdGggZD0iTTcuOTk5NTEgOS4wMjE0OEwxMC42MTE0IDYuNDA5NTciIHN0cm9rZT0iYmxhY2siIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgo8cGF0aCBkPSJNNi40NzUxIDAuOTIzODI4SDkuNTI0NDkiIHN0cm9rZT0iYmxhY2siIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgo8L3N2Zz4K","../assets/icons/function/arrow-right.svg":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPG1hc2sgaWQ9Im1hc2swXzIwMjBfMTAzMSIgc3R5bGU9Im1hc2stdHlwZTpsdW1pbmFuY2UiIG1hc2tVbml0cz0idXNlclNwYWNlT25Vc2UiIHg9IjIiIHk9IjIiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMiI+CjxwYXRoIGQ9Ik0yIDJMMiAxNEgxNFYySDJaIiBmaWxsPSJ3aGl0ZSIvPgo8L21hc2s+CjxnIG1hc2s9InVybCgjbWFzazBfMjAyMF8xMDMxKSI+CjxtYXNrIGlkPSJtYXNrMV8yMDIwXzEwMzEiIHN0eWxlPSJtYXNrLXR5cGU6bHVtaW5hbmNlIiBtYXNrVW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4PSIyIiB5PSIyIiB3aWR0aD0iMTIiIGhlaWdodD0iMTIiPgo8cGF0aCBkPSJNMiAyTDIgMTRIMTRWMkgyWiIgZmlsbD0id2hpdGUiLz4KPC9tYXNrPgo8ZyBtYXNrPSJ1cmwoI21hc2sxXzIwMjBfMTAzMSkiPgo8cGF0aCBkPSJNNS41IDMuMTI1TDEwLjUgOEw1LjUgMTIuODc1IiBzdHJva2U9ImJsYWNrIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9nPgo8L2c+Cjwvc3ZnPgo=","../assets/icons/function/arrow-down.svg":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPG1hc2sgaWQ9Im1hc2swXzIwMTlfOTcwIiBzdHlsZT0ibWFzay10eXBlOmx1bWluYW5jZSIgbWFza1VuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeD0iMiIgeT0iMiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEyIj4KPHBhdGggZD0iTTE0IDJIMlYxNEgxNFYyWiIgZmlsbD0id2hpdGUiLz4KPC9tYXNrPgo8ZyBtYXNrPSJ1cmwoI21hc2swXzIwMTlfOTcwKSI+CjxtYXNrIGlkPSJtYXNrMV8yMDE5Xzk3MCIgc3R5bGU9Im1hc2stdHlwZTpsdW1pbmFuY2UiIG1hc2tVbml0cz0idXNlclNwYWNlT25Vc2UiIHg9IjIiIHk9IjIiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMiI+CjxwYXRoIGQ9Ik0xNCAySDJWMTRIMTRWMloiIGZpbGw9IndoaXRlIi8+CjwvbWFzaz4KPGcgbWFzaz0idXJsKCNtYXNrMV8yMDE5Xzk3MCkiPgo8cGF0aCBkPSJNMTIuODc1IDUuNUw4IDEwLjVMMy4xMjUgNS41IiBzdHJva2U9ImJsYWNrIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9nPgo8L2c+Cjwvc3ZnPgo=","../assets/icons/business/book-open.svg":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIxLjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTEyIDV2MTYiLz48cGF0aCBkPSJNMjAuMDAxIDE5QTIgMiAwIDAwMjIgMTdWNWEyIDIgMCAwMC0xLjk5OS0yTDE2IDMuMDAyQTUgNSAwIDAwMTIgNWE1IDUgMCAwMC00LTJINGEyIDIgMCAwMC0yIDJ2MTJhMiAyIDAgMDAxLjk5OSAySDhhNSA1IDAgMDE0IDIgNSA1IDAgMDE0LTJ6Ii8+PC9zdmc+Cg==","../assets/icons/sidebar/more-round.svg":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTguMDAwMiAxNC40NDc3QzExLjU2MDUgMTQuNDQ3NyAxNC40NDY3IDExLjU2MTUgMTQuNDQ2NyA4LjAwMTE4QzE0LjQ0NjcgNC40NDA4OCAxMS41NjA1IDEuNTU0NjkgOC4wMDAyIDEuNTU0NjlDNC40Mzk5IDEuNTU0NjkgMS41NTM3MSA0LjQ0MDg4IDEuNTUzNzEgOC4wMDExOEMxLjU1MzcxIDExLjU2MTUgNC40Mzk5IDE0LjQ0NzcgOC4wMDAyIDE0LjQ0NzdaIiBzdHJva2U9ImJsYWNrIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik05LjkxODQ2IDcuOTk5NjFDOS45MTg0NiA4LjM1ODU5IDEwLjIwOTUgOC42NDk2MSAxMC41Njg1IDguNjQ5NjFDMTAuOTI3NCA4LjY0OTYxIDExLjIxODUgOC4zNTg1OSAxMS4yMTg1IDcuOTk5NjFDMTEuMjE4NSA3LjY0MDYzIDEwLjkyNzQgNy4zNDk2MSAxMC41Njg1IDcuMzQ5NjFDMTAuMjA5NSA3LjM0OTYxIDkuOTE4NDYgNy42NDA2MyA5LjkxODQ2IDcuOTk5NjFaTTUuNDMyNzEgOC42NDk2MUM1LjA3MzczIDguNjQ5NjEgNC43ODI3MSA4LjM1ODU5IDQuNzgyNzEgNy45OTk2MUM0Ljc4MjcxIDcuNjQwNjMgNS4wNzM3MyA3LjM0OTYxIDUuNDMyNzEgNy4zNDk2MUM1Ljc5MTY5IDcuMzQ5NjEgNi4wODI3MiA3LjY0MDYzIDYuMDgyNzIgNy45OTk2MUM2LjA4MjcyIDguMzU4NTkgNS43OTE2OSA4LjY0OTYxIDUuNDMyNzEgOC42NDk2MVpNOC4wMDA2IDguNjQ5NjFDNy42NDE1OSA4LjY0OTYxIDcuMzUwNTkgOC4zNTg1OSA3LjM1MDU5IDcuOTk5NjFDNy4zNTA1OSA3LjY0MDYzIDcuNjQxNTkgNy4zNDk2MSA4LjAwMDYgNy4zNDk2MUM4LjM1OTU4IDcuMzQ5NjEgOC42NTA1OSA3LjY0MDYzIDguNjUwNTkgNy45OTk2MUM4LjY1MDU5IDguMzU4NTkgOC4zNTk1OCA4LjY0OTYxIDguMDAwNiA4LjY0OTYxWiIgZmlsbD0iYmxhY2siLz4KPC9zdmc+Cg=="};

function MenuIcon({ src, className = "" }) {
  const source = MENU_ICON_ASSETS[src] || src;
  return <span className={`mi-icon ${className}`} aria-hidden="true" style={{
    WebkitMaskImage: `url("${source}")`, maskImage: `url("${source}")`,
  }} />;
}

function MenuLabel({ name, onDoubleClick }) {
  const viewport = useRef(null);
  const content = useRef(null);
  const [metrics, setMetrics] = useState({ overflow: false, distance: 0 });
  useEffect(() => {
    const box = viewport.current;
    const text = content.current;
    if (!box || !text) return;
    let disposed = false;
    const measure = () => {
      if (disposed) return;
      const width = text.getBoundingClientRect().width;
      const overflow = width > box.clientWidth + 1;
      const distance = width + 32;
      setMetrics(previous => previous.overflow === overflow && previous.distance === distance ? previous : { overflow, distance });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(text);
    measure();
    document.fonts?.ready.then(measure);
    return () => { disposed = true; observer.disconnect(); };
  }, [name]);
  return <span ref={viewport} className={`mi-label${metrics.overflow ? " mi-label-overflow" : ""}`} onDoubleClick={onDoubleClick}
    style={{ "--mi-scroll-distance": `${-metrics.distance}px`, "--mi-scroll-duration": `${Math.max(6, metrics.distance / 35)}s` }}>
    <span className="mi-label-track"><span ref={content} className="mi-label-copy">{name}</span>{metrics.overflow && <span className="mi-label-copy" aria-hidden="true">{name}</span>}</span>
  </span>;
}

export default function MenuItem({
  id,
  className = "",
  style,
  items = [],
  size = "large",
  variant = "default",
  level = "level-1",
  dropdownIcon = true,
  leadingIcon = true,
  trailingIcon = false,
  newChatAction = true,
  renameable = false,
  onRename,
  defaultExpanded = false,
  activeId,
  onSelect,
  onToggle,
  onTrailingAction,
  onNewChatAction,
}) {
  return <div id={id} className={["mi-menu", `mi-menu-${size}`, `mi-menu-${variant}`, className].filter(Boolean).join(" ")} style={style} role="list">
    {items.map(item => <MenuRow key={item.id} item={item} level={level} dropdownIcon={dropdownIcon} leadingIcon={leadingIcon} trailingIcon={trailingIcon} newChatAction={newChatAction}
      renameable={renameable} onRename={onRename} defaultExpanded={defaultExpanded} activeId={activeId} onSelect={onSelect} onToggle={onToggle} onTrailingAction={onTrailingAction} onNewChatAction={onNewChatAction} />)}
  </div>;
}

export function MenuRow({ initialEditing = false, inputAutoFocus = true, renameable, onRename, item, level, dropdownIcon, leadingIcon, trailingIcon, submenu = false, newChatAction = true, defaultExpanded, activeId, onSelect, onToggle, onTrailingAction, onNewChatAction }) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const [editing, setEditing] = useState(initialEditing);
  const [draft, setDraft] = useState("");
  const [renamed, setRenamed] = useState(null);
  const editingRef = useRef(initialEditing);
  const clickTimer = useRef(null);
  useEffect(() => () => clearTimeout(clickTimer.current), []);
  const name = renamed?.source === item.label ? renamed.value : item.label;
  const currentItem = { ...item, label: name };
  const expanded = item.expanded ?? internalExpanded;
  function beginRename(event) {
    if (!renameable) return;
    event.preventDefault();
    event.stopPropagation();
    clearTimeout(clickTimer.current);
    editingRef.current = true;
    setDraft("");
    setEditing(true);
  }
  function finishRename() {
    if (initialEditing) return; // Keep the documentation specimen in editing mode.
    if (!editingRef.current) return;
    editingRef.current = false;
    setEditing(false);
    if (!draft.trim() || draft === name) return;
    setRenamed({ source: item.label, value: draft });
    onRename?.(currentItem, draft);
  }
  function selectContent(event) {
    event.stopPropagation();
    const activate = () => { if (rowExpands) toggle(); else onSelect?.(currentItem); };
    // Defer only name clicks so a double click never also expands/selects the row.
    if (renameable && event.target.closest(".mi-label") && event.detail > 0) {
      clearTimeout(clickTimer.current);
      if (event.detail === 1) clickTimer.current = setTimeout(activate, 300);
    } else activate();
  }
  const rowExpands = item.type === "folder" || (level === "level-1" && dropdownIcon);
  const leadingIconSrc = item.type === "folder" && expanded
    ? "../assets/icons/sidebar/folder-open.svg"
    : item.iconSrc || DEFAULT_ICON;
  /* 子节点:存在 children 且展开时,在行下渲染子菜单(level-2 子菜单项);
     子菜单形态为纯文本 + 右侧更多图标 —— 无展开/收起箭头、无前置图标、无新建对话操作 */
  const hasChildren = Array.isArray(item.children) && item.children.length > 0;
  /* 选中态:activeId 与行 id 一致时常驻高亮 */
  const selected = activeId !== undefined && activeId === item.id;
  function toggle() {
    const next = !expanded;
    if (item.expanded === undefined) setInternalExpanded(next);
    onToggle?.({ ...currentItem, expanded: next });
  }
  return <>
    <div className={`mi-row${rowExpands ? " mi-row-expandable" : ""}${editing ? " mi-row-editing" : ""}${selected ? " mi-row-selected" : ""}`} role="listitem" onClick={rowExpands && !editing ? toggle : undefined}>
      {level === "level-2" && <span className="mi-disclosure-space" aria-hidden="true" />}
      {dropdownIcon && <button type="button" className="mi-disclosure" aria-label={expanded ? "收起" : "展开"} aria-expanded={expanded} onClick={event => { event.stopPropagation(); toggle(); }}>
        <MenuIcon src={expanded ? EXPANDED_ICON : COLLAPSED_ICON} />
      </button>}
    {editing ? <>
      {leadingIcon && (item.icon ? <span className="mi-leading-icon" style={{display:"inline-flex",flex:"none"}}>{item.icon}</span> : <MenuIcon src={leadingIconSrc} className="mi-leading-icon" />)}
      <input className="mi-rename-input" aria-label="重命名" autoFocus={inputAutoFocus} value={draft}
        onChange={event => setDraft(event.target.value)} onBlur={finishRename}
        onClick={event => event.stopPropagation()} onDoubleClick={event => event.stopPropagation()}
        onKeyDown={event => {
          event.stopPropagation();
          if (event.key === "Enter" && !event.nativeEvent.isComposing && event.keyCode !== 229) {
            event.preventDefault();
            finishRename();
          }
        }} />
    </> : <>
      <button type="button" className="mi-main" role={typeof item.switchChecked === "boolean" ? "switch" : typeof item.checked === "boolean" ? "checkbox" : undefined} aria-checked={typeof item.switchChecked === "boolean" ? item.switchChecked : item.indeterminate ? "mixed" : item.checked} aria-expanded={rowExpands ? expanded : undefined} onClick={selectContent}>
        {leadingIcon && (item.icon ? <span className="mi-leading-icon" style={{display:"inline-flex",flex:"none"}}>{item.icon}</span> : <MenuIcon src={leadingIconSrc} className="mi-leading-icon" />)}
        {typeof item.checked === "boolean" && <span inert="" aria-hidden="true" style={{display:"inline-flex",pointerEvents:"none"}}><Checkbox checked={item.checked} indeterminate={item.indeterminate} size={item.checkboxSize} tone={item.checkboxTone}/></span>}
        <MenuLabel name={name} onDoubleClick={beginRename} />
        {item.suffix && <span style={{display:"inline-flex",flex:"none"}} aria-hidden="true">{item.suffix}</span>}
      </button>
      {trailingIcon && (
        <span className="mi-trailing-region mi-trailing-region--actions">
          {/* 默认尾随图标(云朵/显示器/⋯):行 hover 时隐藏,由 hover 组接管 */}
          <button type="button" className="mi-trailing-action" aria-label="更多" onClick={event => { event.stopPropagation(); onTrailingAction?.(currentItem); }}>
            {item.trailingIcon || <MenuIcon src={MORE_ICON} />}
          </button>
          {/* hover 操作组(所有行):更多在前;hover 时替换默认图标。
             新建对话仅普通行且 newChatAction 开启时渲染 —— 子菜单项与对话分组都只有更多 */}
          <span className="mi-trailing-hover">
            <button type="button" className="mi-trailing-action" aria-label="更多" onClick={event => { event.stopPropagation(); onTrailingAction?.(currentItem); }}>
              <MenuIcon src={MORE_ICON} />
            </button>
            {!submenu && newChatAction && (
              <button type="button" className="mi-trailing-action" aria-label="新建对话" onClick={event => { event.stopPropagation(); onNewChatAction?.(currentItem); }}>
                <MenuIcon src={NEW_CHAT_ICON} />
              </button>
            )}
          </span>
        </span>
      )}
      {item.statusDot && <span className="mi-status-dot" aria-hidden="true" />}
    </>}

  </div>
  {hasChildren && expanded ? (
    /* 子菜单:纯文本子菜单项 —— 无前置图标(leadingIcon=false)、无展开箭头、
       尾部仅更多图标(不渲染 hover 操作组),继承选中/选择行为 */
    <div className="mi-children" role="group">
      {item.children.map(child => (
        <MenuRow key={child.id} item={child} level="level-2" dropdownIcon={false} leadingIcon={false} trailingIcon={trailingIcon} submenu newChatAction={newChatAction}
          renameable={renameable} onRename={onRename} defaultExpanded={false} activeId={activeId} onSelect={onSelect} onToggle={onToggle}
          onTrailingAction={onTrailingAction} onNewChatAction={onNewChatAction} />
      ))}
    </div>
  ) : null}
  </>;
}
