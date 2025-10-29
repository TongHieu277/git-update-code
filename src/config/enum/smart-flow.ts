export enum ConditionalOperator {
  LongerThan,
  LongerThanOrEqual,
  ShorterThan,
  ShorterThanOrEqual,
  Contain,
  NotContain,
  Equal,
  NotEqual,
}

export enum ConditionalOperatorRelationship {
  And,
  Or,
}

export enum NodeGroupType {
  LargeLanguageModel,
  Plugin,
  Workflow,
  Logic,
  InputAndOutput,
  ConversationManagement,
  Data,
  Utilities,
}

export enum NodeType {
  Start,
  End,
  LargeLanguageModel,
  Plugin,
  Workflow,
  Code,
  Condition,
  IntentRecognition,
  Loop,
  Batch,
  VariableMerge,
  Input,
  Output,
  CreateConversation,
  ClearConversationHistory,
  QueryMessageList,
  KnowledgeWriting,
  KnowledgeRetrieval,
  Variable,
  Database,
  LongtermMemory,
  VariableAssign,
  Question,
  TextProcessing,
  Form,
}

export enum DataType {
  String,
  File,
  Integer,
  Boolean,
  Number,
  Object,
  ArrayString,
  ArrayFile,
  ArrayInteger,
  ArrayBoolean,
  ArrayNumber,
  ArrayObject,
}

export enum FileDataType {
  Default,
  Image,
  Doc,
  Code,
  PPT,
  TXT,
  Excel,
  Audio,
  Zip,
  Video,
  Svg,
  Voice,
}

export enum ArrayFileDataType {
  ArrayDefault,
  ArrayImage,
  ArrayDoc,
  ArrayCode,
  ArrayPPT,
  ArrayTXT,
  ArrayExcel,
  ArrayAudio,
  ArrayZip,
  ArrayVideo,
  ArraySvg,
  ArrayVoice,
}

export enum WorkflowStatus {
  DRAFT,
  PUBLISH,
}

export enum WorkflowZoomOptions {
  ZoomOut,
  ZoomIn,
  AutoFit,
  ZoomToFiftyPercent,
  ZoomToOneHundredPercent,
  ZoomToOneHundredFiftyPercent,
  ZoomToTwoHundredPercent,
}

export const convertNodeGroupTypeFromValueToName = (nodeGroupType: NodeGroupType): string | undefined => {
  switch (nodeGroupType) {
    case NodeGroupType.LargeLanguageModel:
      return 'LLM';

    case NodeGroupType.Plugin:
      return 'Plugin';

    case NodeGroupType.Workflow:
      return 'Workflow';

    case NodeGroupType.Logic:
      return 'Logic';

    case NodeGroupType.InputAndOutput:
      return 'Input&Output';

    case NodeGroupType.ConversationManagement:
      return 'Conversation management';

    case NodeGroupType.Data:
      return 'Data';

    case NodeGroupType.Utilities:
      return 'Utilities';

    default:
      return undefined;
  }
};

export const convertDataTypeFromValueToName = (dataType: DataType): string | undefined => {
  switch (dataType) {
    case DataType.String:
      return 'String';

    case DataType.File:
      return 'File';

    case DataType.Integer:
      return 'Integer';

    case DataType.Boolean:
      return 'Boolean';

    case DataType.Number:
      return 'Number';

    case DataType.Object:
      return 'Object';

    case DataType.ArrayString:
      return 'Array<String>';

    case DataType.ArrayFile:
      return 'Array<File>';

    case DataType.ArrayInteger:
      return 'Array<Integer>';

    case DataType.ArrayBoolean:
      return 'Array<Boolean>';

    case DataType.ArrayNumber:
      return 'Array<Number>';

    case DataType.ArrayObject:
      return 'Array<Object>';

    default:
      return undefined;
  }
};

export const convertFileDataTypeFromValueToName = (fileDataType: FileDataType): string | undefined => {
  switch (fileDataType) {
    case FileDataType.Default:
      return 'Default';

    case FileDataType.Image:
      return 'Image';

    case FileDataType.Doc:
      return 'Doc';

    case FileDataType.Code:
      return 'Code';

    case FileDataType.PPT:
      return 'PPT';

    case FileDataType.TXT:
      return 'TXT';

    case FileDataType.Excel:
      return 'Excel';

    case FileDataType.Audio:
      return 'Audio';

    case FileDataType.Zip:
      return 'Zip';

    case FileDataType.Video:
      return 'Video';

    case FileDataType.Svg:
      return 'Svg';

    case FileDataType.Voice:
      return 'Voice';

    default:
      return undefined;
  }
};

export const convertArrayFileDataTypeFromValueToName = (arrayFileDataType: ArrayFileDataType): string | undefined => {
  switch (arrayFileDataType) {
    case ArrayFileDataType.ArrayDefault:
      return 'Default';

    case ArrayFileDataType.ArrayImage:
      return 'Array<Image>';

    case ArrayFileDataType.ArrayDoc:
      return 'Array<Doc>';

    case ArrayFileDataType.ArrayCode:
      return 'Array<Code>';

    case ArrayFileDataType.ArrayPPT:
      return 'Array<PPT>';

    case ArrayFileDataType.ArrayTXT:
      return 'Array<TXT>';

    case ArrayFileDataType.ArrayExcel:
      return 'Array<Excel>';

    case ArrayFileDataType.ArrayAudio:
      return 'Array<Audio>';

    case ArrayFileDataType.ArrayZip:
      return 'Array<Zip>';

    case ArrayFileDataType.ArrayVideo:
      return 'Array<Video>';

    case ArrayFileDataType.ArraySvg:
      return 'Array<Svg>';

    case ArrayFileDataType.ArrayVoice:
      return 'Array<Voice>';

    default:
      return undefined;
  }
};

export const convertConditionalOperatorFromValueToText = (
  conditionalOperator: ConditionalOperator,
): string | undefined => {
  switch (conditionalOperator) {
    case ConditionalOperator.LongerThan:
      return 'longer than';

    case ConditionalOperator.LongerThanOrEqual:
      return 'longer than or equal';

    case ConditionalOperator.ShorterThan:
      return 'shorter than';

    case ConditionalOperator.ShorterThanOrEqual:
      return 'shorter than or equal';

    case ConditionalOperator.Equal:
      return 'equal';

    case ConditionalOperator.NotEqual:
      return 'not equal';

    case ConditionalOperator.Contain:
      return 'contain';

    case ConditionalOperator.NotContain:
      return 'not contain';

    default:
      return undefined;
  }
};

export const convertConditionalOperatorFromValueToName = (
  conditionalOperator?: ConditionalOperator | string,
): string | undefined => {
  switch (conditionalOperator) {
    case ConditionalOperator.LongerThan:
      return '>';

    case ConditionalOperator.LongerThanOrEqual:
      return '≥';

    case ConditionalOperator.ShorterThan:
      return '<';

    case ConditionalOperator.ShorterThanOrEqual:
      return '≤';

    case ConditionalOperator.Equal:
      return '=';

    case ConditionalOperator.NotEqual:
      return '≠';

    case ConditionalOperator.Contain:
      return '⊃';

    case ConditionalOperator.NotContain:
      return '⊅';

    default:
      return undefined;
  }
};

export const convertWorkflowZoomOptionsFromValueToName = (
  workflowZoomOptions: WorkflowZoomOptions,
): string | undefined => {
  switch (workflowZoomOptions) {
    case WorkflowZoomOptions.ZoomOut:
      return 'Zoom Out';

    case WorkflowZoomOptions.ZoomIn:
      return 'Zoom In';

    case WorkflowZoomOptions.AutoFit:
      return 'Auto-fit';

    case WorkflowZoomOptions.ZoomToFiftyPercent:
      return 'Zoom to 50%';

    case WorkflowZoomOptions.ZoomToOneHundredPercent:
      return 'Zoom to 100%';

    case WorkflowZoomOptions.ZoomToOneHundredFiftyPercent:
      return 'Zoom to 150%';

    case WorkflowZoomOptions.ZoomToTwoHundredPercent:
      return 'Zoom to 200%';

    default:
      return undefined;
  }
};
