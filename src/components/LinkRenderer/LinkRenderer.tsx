import { Component, ReactNode } from 'react';

class LinkRenderer extends Component {
  render(): ReactNode {
    return <a style={{ textDecoration: 'underline' }} target="_blank" rel="noopener noreferrer" {...this.props}></a>;
  }
}

export default LinkRenderer;
