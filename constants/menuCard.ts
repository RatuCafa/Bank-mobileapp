import type { AppMenu } from "../types";

export const menuCard: AppMenu[] = [
    { title: "Account and Card", iconName: "wallet", iconColor : '#4B0082', navigator: "/"},
    { title: "Tranfers", iconName: "arrow-alt-circle-left", iconColor : '#FF1493', navigator: "/menu/transferScreen"},
    { title: "Bill", iconName: "address-card", iconColor : '#00BFFF', navigator: "/menu/reminderScreen"},
    { title: "Mobile Prepaid", iconName: "circle", iconColor : '#FFA500', navigator: "/menu/push"},
    { title: "Pay the all", iconName: "receipt", iconColor : '#20B2AA', navigator: "/"},
    { title: "Save online", iconName: "box", iconColor : '#4B0082', navigator: "/menu/libsystem"},
    { title: "Credit card", iconName: "credit-card", iconColor : '#FF8C00', navigator: "/menu/pengeluaran"},
    { title: "Catatan", iconName: "info-circle", iconColor : '#0000CD', navigator: "/menu/tableExam"},
    { title: "Currency", iconName: "book-open", iconColor : '#DC143C', navigator: "/menu/dumpScreen"},
];