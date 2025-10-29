'use client';

import { FC, useReducer } from 'react';
import { AddStaff } from './StepsComponents/AddStaff';
import { CompanyName } from './StepsComponents/CompanyName';
import { DepartmentName } from './StepsComponents/DepartmentName';
import { FinishSetup } from './StepsComponents/FinishSetup';

import clsx from 'clsx';
import cssModuleClasses from './WorkSpace.module.scss';

export interface State {
  currentStep: number;
}

export interface StepsProps {
  onAddMoreDepartment?: () => void;
  changeStep: () => void;
}

type Action = { type: 'SET_STEP'; payload: number } | { type: 'RESET_DEPARTMENT_FORM' };

const initialState: State = {
  currentStep: 0,
};

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, currentStep: action.payload };
    case 'RESET_DEPARTMENT_FORM':
      return { ...state, currentStep: 1 };
    default:
      return state;
  }
};

const WorkSpaceSetup: FC = () => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const steps = [
    {
      title: 'Tên công ty',
      component: (
        <CompanyName
          changeStep={() => {
            dispatch({ type: 'SET_STEP', payload: 1 });
          }}
        />
      ),
    },
    {
      title: 'Tên phòng ban',
      component: (
        <DepartmentName
          changeStep={() => {
            dispatch({ type: 'SET_STEP', payload: 2 });
          }}
        />
      ),
    },
    {
      title: 'Thêm nhân sự',
      component: (
        <AddStaff
          onAddMoreDepartment={() => dispatch({ type: 'RESET_DEPARTMENT_FORM' })}
          changeStep={() => dispatch({ type: 'SET_STEP', payload: 3 })}
        />
      ),
    },
    {
      title: 'Hoàn thành cài đặt',
      component: <FinishSetup />,
    },
  ];

  return (
    <div className={cssModuleClasses['work-space-setup']}>
      <div className="pb-4 space-y-8 text-center mt-10">
        <div className="flex gap-8 justify-center">
          {steps.map((step, index) => (
            <div
              key={index}
              // onClick={() => dispatch({ type: 'SET_STEP', payload: index })}
              className={clsx(
                cssModuleClasses['step-item'],
                state.currentStep === index ? cssModuleClasses['step-active'] : 'cursor-pointer',
              )}
            >
              <div className="flex items-center p-3">{index + 1}</div>
              <span>{step.title}</span>
            </div>
          ))}
        </div>
        <div>{steps[state.currentStep].component}</div>
      </div>
    </div>
  );
};

export default WorkSpaceSetup;
