import cssModuleClasses from './SmartAssistantAnswered.module.scss';

const handleToggleDisplay = (isDisplay: boolean, classNameElement: string, classNameHiddenElement?: string): void => {
  const element: HTMLDivElement | null = document.querySelector(`div.${cssModuleClasses[classNameElement]}`);

  if (element) {
    if (isDisplay) {
      if (element.classList.contains(cssModuleClasses[classNameHiddenElement || classNameElement + '--hidden'])) {
        element.classList.remove(cssModuleClasses[classNameHiddenElement || classNameElement + '--hidden']);
      }
    } else {
      if (!element.classList.contains(cssModuleClasses[classNameHiddenElement || classNameElement + '--hidden'])) {
        element.classList.add(cssModuleClasses[classNameHiddenElement || classNameElement + '--hidden']);
      }
    }
  }
};

export const handleToggleDisplayHistoryAssistant = (isDisplay: boolean): void => {
  setTimeout(() => {
    handleToggleDisplay(isDisplay, 'result-chat-aiva');
  }, 500);
};
