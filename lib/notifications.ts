export const addInfoNotification = (message: string) => {
  if (typeof window !== "undefined") {
    const event = new CustomEvent("show-notification", {
      detail: {
        type: "info",
        title: "Information",
        message,
        category: "system",
      },
    })
    window.dispatchEvent(event)
  }
}

export const addSuccessNotification = (message: string) => {
  if (typeof window !== "undefined") {
    const event = new CustomEvent("show-notification", {
      detail: {
        type: "success",
        title: "Success",
        message,
        category: "system",
      },
    })
    window.dispatchEvent(event)
  }
}

export const addErrorNotification = (message: string) => {
  if (typeof window !== "undefined") {
    const event = new CustomEvent("show-notification", {
      detail: {
        type: "error",
        title: "Error",
        message,
        category: "system",
      },
    })
    window.dispatchEvent(event)
  }
}
