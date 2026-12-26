import { useState } from "react";
import {
  Accordion,
  Combobox,
  Dialog,
  Disclosure,
  MenuButton,
  SkipLink,
  Tabs,
} from "@practa11y/accessible-components";

const countries = [
  { id: "gb", label: "United Kingdom" },
  { id: "ie", label: "Ireland" },
  { id: "fr", label: "France" },
  { id: "de", label: "Germany" },
  { id: "es", label: "Spain" },
  { id: "it", label: "Italy" },
];

export function App() {
  return (
    <>
      <SkipLink />
      <header className="demo-header">
        <p className="demo-brand">Practa11y</p>
        <h1>Accessible components showcase</h1>
        <p>
          Headless hooks, styled React components, and HTML blueprints for WCAG 2.2 AA/AAA patterns
          from PRACTA11Y LTD.
        </p>
        <nav className="demo-nav" aria-label="Showcase sections">
          <a href="#combobox">Combobox</a>
          <a href="#dialog">Dialog</a>
          <a href="#accordion">Accordion</a>
          <a href="#menu">Menu button</a>
          <a href="#tabs">Tabs</a>
        </nav>
      </header>
      <main id="main-content" className="demo-main" tabIndex={-1}>
        <ComboboxSection />
        <DialogSection />
        <AccordionSection />
        <MenuSection />
        <TabsSection />
      </main>
      <footer className="demo-footer">
        <p>
          Built by <a href="https://practa11y.com">PRACTA11Y LTD</a>. Contact{" "}
          <a href="mailto:info@practa11y.co.uk">info@practa11y.co.uk</a>.
        </p>
        <p>
          See the{" "}
          <a href="https://github.com/practa11y/wcag-2.2-checklist">WCAG 2.2 checklist</a> for the
          success criteria these components are tested against.
        </p>
      </footer>
    </>
  );
}

function ComboboxSection() {
  const [selected, setSelected] = useState("");
  return (
    <section className="demo-section" id="combobox" aria-labelledby="combobox-heading">
      <h2 id="combobox-heading">Combobox</h2>
      <p>Type to filter, then use arrow keys, Home, End, Enter, and Escape.</p>
      <Combobox
        label="Country"
        hint="Start typing a country name."
        items={countries}
        onSelect={(item) => setSelected(item.label)}
      />
      {selected ? <p>Selected country: {selected}</p> : null}
    </section>
  );
}

function DialogSection() {
  const [open, setOpen] = useState(false);
  return (
    <section className="demo-section" id="dialog" aria-labelledby="dialog-heading">
      <h2 id="dialog-heading">Dialog</h2>
      <p>The dialog traps focus, closes with Escape, and returns focus to the trigger.</p>
      <button type="button" className="p11y-button" onClick={() => setOpen(true)}>
        Open account dialog
      </button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Account preferences"
        description="Update how Practa11y contacts you about accessibility reviews."
      >
        <p>Choose whether you want email updates. You can close this dialog at any time.</p>
        <div className="demo-actions">
          <button type="button" className="p11y-button" onClick={() => setOpen(false)}>
            Save preferences
          </button>
          <button
            type="button"
            className="p11y-button p11y-button--secondary"
            onClick={() => setOpen(false)}
          >
            Cancel
          </button>
        </div>
      </Dialog>
    </section>
  );
}

function AccordionSection() {
  return (
    <section className="demo-section" id="accordion" aria-labelledby="accordion-heading">
      <h2 id="accordion-heading">Disclosure and accordion</h2>
      <Disclosure summary="What is a disclosure?">
        A disclosure is a single button that shows or hides related content.
      </Disclosure>
      <h3>Accordion</h3>
      <p>Use Up and Down arrows, Home, and End to move between accordion headers.</p>
      <Accordion type="single" collapsible defaultValue="keyboard">
        <Accordion.Item value="keyboard">
          <Accordion.Header>
            <Accordion.Trigger>Keyboard support</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            Enter or Space toggles a section. Arrow keys move between headers.
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="modes">
          <Accordion.Header>
            <Accordion.Trigger>Expand modes</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            Single mode keeps one panel open. Multiple mode allows several panels at once.
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="semantics">
          <Accordion.Header>
            <Accordion.Trigger>Semantics</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            Headers are real heading elements wrapping native buttons with aria-expanded.
          </Accordion.Content>
        </Accordion.Item>
      </Accordion>
    </section>
  );
}

function MenuSection() {
  const [lastAction, setLastAction] = useState("");
  return (
    <section className="demo-section" id="menu" aria-labelledby="menu-heading">
      <h2 id="menu-heading">Menu button</h2>
      <p>Open the menu, then use arrows, Home, End, letter keys, and Escape.</p>
      <MenuButton
        label="Account actions"
        items={[
          { id: "profile", label: "View profile", onSelect: () => setLastAction("View profile") },
          { id: "settings", label: "Settings", onSelect: () => setLastAction("Settings") },
          { id: "signout", label: "Sign out", onSelect: () => setLastAction("Sign out") },
        ]}
      />
      {lastAction ? <p>Last action: {lastAction}</p> : null}
    </section>
  );
}

function TabsSection() {
  return (
    <section className="demo-section" id="tabs" aria-labelledby="tabs-heading">
      <h2 id="tabs-heading">Tabs</h2>
      <h3>Automatic activation</h3>
      <Tabs defaultValue="overview">
        <Tabs.List aria-label="Automatic documentation tabs">
          <Tabs.Tab value="overview">Overview</Tabs.Tab>
          <Tabs.Tab value="keyboard">Keyboard</Tabs.Tab>
          <Tabs.Tab value="aria">ARIA</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="overview">Tabs keep related content in one place.</Tabs.Panel>
        <Tabs.Panel value="keyboard">Arrow keys move selection in automatic mode.</Tabs.Panel>
        <Tabs.Panel value="aria">Each tab exposes aria-selected and aria-controls.</Tabs.Panel>
      </Tabs>
      <h3>Manual activation</h3>
      <Tabs defaultValue="one" activationMode="manual">
        <Tabs.List aria-label="Manual documentation tabs">
          <Tabs.Tab value="one">First</Tabs.Tab>
          <Tabs.Tab value="two">Second</Tabs.Tab>
          <Tabs.Tab value="three">Third</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="one">Focus can move without changing the selected panel.</Tabs.Panel>
        <Tabs.Panel value="two">Press Enter or Space to activate the focused tab.</Tabs.Panel>
        <Tabs.Panel value="three">Manual activation helps when panels are expensive to load.</Tabs.Panel>
      </Tabs>
    </section>
  );
}
