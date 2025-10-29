import { Button, ButtonProps } from 'antd';
import { FC } from 'react';

const CustomButton: FC<ButtonProps> = ({ children, disabled, ...props }) => {
  return (
    <Button
      disabled={disabled}
      {...props}
      style={{
        background: 'linear-gradient(90deg, #019d8a 0%, #0576cb 100%)',
        border: 'none',
        color: '#fff',
      }}
    >
      {children}
    </Button>
  );
};

export default CustomButton;
