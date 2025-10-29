import { configureStore } from '@reduxjs/toolkit';

import { activeAccountReducer } from '@/api/activeAccount';
import { authReducer } from '@/api/auth';
import { botReducer } from '@/api/bot';
import { categoryPromptReducer } from '@/api/category-prompt';
import { chatReducer } from '@/api/chat';
import { configReducer } from '@/api/config';
import { createImageReducer } from '@/api/create-image';
import { createVideoReducer } from '@/api/create-video';
import { discoverReducer } from '@/api/discover';
import { memberReducer } from '@/api/group-member';
import { managerReducer } from '@/api/manager';
import { orderReducer } from '@/api/order';
import { overviewReducer } from '@/api/overview';
import { paymentReducer } from '@/api/payment';
import { powerPointReducer } from '@/api/power-point';
import { promptReducer } from '@/api/prompt';
import { smartWorkflowReducer } from '@/api/smart-workflow';
import { soundModuleReducer } from '@/api/sound-module';
import { workspaceReducer } from '@/api/work-space';
import { workspaceDashboardReducer } from '@/api/work-space-dashboard';
import { chatbotDashboardReducer } from '@/api/chatbot-dashboard';

export default configureStore({
  devTools: process.env.NODE_ENV !== 'production',
  reducer: {
    activeAccount: activeAccountReducer,
    auth: authReducer,
    bot: botReducer,
    categoryPrompt: categoryPromptReducer,
    chat: chatReducer,
    config: configReducer,
    createImage: createImageReducer,
    createVideo: createVideoReducer,
    manager: managerReducer,
    order: orderReducer,
    payment: paymentReducer,
    powerPoint: powerPointReducer,
    prompt: promptReducer,
    smartWorkflow: smartWorkflowReducer,
    soundModule: soundModuleReducer,
    overview: overviewReducer,
    workspace: workspaceReducer,
    member: memberReducer,
    discover: discoverReducer,
    workspaceDashboard: workspaceDashboardReducer,
    chatbotDashboard: chatbotDashboardReducer,
  },
});
