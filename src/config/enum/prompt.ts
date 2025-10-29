export enum PromptType {
  DEFAULT,
  IMAGE,
  GPT,
}

export enum PromptAttributeType {
  Text = 'Text',
  Checkbox = 'Checkbox',
  Select = 'Select',
  Textarea = 'Textarea',
  File = 'File',
}

export enum PromptWorkflowType {
  GPT,
  IMAGE,
  PROMPT_WORKFLOW,
  VIDEO,
}

export enum PromptWordSpaceType {
  PROMPT_NORMAL,
  PROMPT_SEARCH,
}

export enum TypePromptPersonal {
  myList = 'myList',
  savedList = 'savedList',
  recentList = 'recentList',
}

export enum AssistantType {
  Assistant,
  WorkAssistant,
  EmployeeActivity,
}

export enum AssistantPageType {
  BASIC_ASSISTANT,
  ADVANCED_ASSISTANT,
}

export const convertAssistantFromValueToName = (key: AssistantType) => {
  switch (key) {
    case AssistantType.WorkAssistant:
      return 'Trợ lý công việc';

    case AssistantType.EmployeeActivity:
      return 'Trợ lý báo cáo hoạt động nhân viên';

    default:
      return '';
  }
};
