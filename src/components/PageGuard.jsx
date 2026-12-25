// Keeps the masthead and the other pages working if one page fails, and offers a
// way out: clearing that page's saved filters, which is what usually breaks it.
import { Component } from 'react';

export default class PageGuard extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  reset = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('sp-team-builder:gear:') || k.startsWith('sp-team-builder:shelf:'))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      /* storage blocked: trying again is enough */
    }
    this.setState({ failed: false });
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="box" role="alert">
        <h2 className="rule">This page didn’t open</h2>
        <p>Resetting its filters usually fixes it. Your teams, characters and builds are kept.</p>
        <button type="button" className="btn" onClick={this.reset}>
          Reset filters and try again
        </button>
      </section>
    );
  }
}
