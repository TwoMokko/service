import { useEffect } from "react";

export function useUnsavedChanges(hasUnsavedChanges: boolean) {
	useEffect(() => {
		function handleBeforeUnload(event: BeforeUnloadEvent) {
			if (!hasUnsavedChanges) return;

			event.preventDefault();
			event.returnValue = "";
		}

		window.addEventListener("beforeunload", handleBeforeUnload);

		return () => {
			window.removeEventListener("beforeunload", handleBeforeUnload);
		};
	}, [hasUnsavedChanges]);
}
