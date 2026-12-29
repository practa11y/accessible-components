import { useMemo, useState, type FormEvent } from "react";
import {
  Accordion,
  CheckboxGroup,
  Combobox,
  DataTable,
  Dialog,
  Disclosure,
  ErrorSummary,
  FormField,
  MenuButton,
  Popover,
  RadioGroup,
  RangeSlider,
  SkipLink,
  Slider,
  Switch,
  Tabs,
  ToastRegion,
  Toolbar,
  Tooltip,
  useToast,
  type ErrorSummaryItem,
} from "@practa11y/accessible-components";

const countries = [
  { id: "gb", label: "United Kingdom" },
  { id: "ie", label: "Ireland" },
  { id: "fr", label: "France" },
  { id: "de", label: "Germany" },
  { id: "es", label: "Spain" },
  { id: "it", label: "Italy" },
];

const audits = [
  { id: "home", name: "Homepage", owner: "Amina", score: 98, status: "Pass" },
  { id: "checkout", name: "Checkout", owner: "Ben", score: 86, status: "Review" },
  { id: "search", name: "Search", owner: "Priya", score: 91, status: "Pass" },
  { id: "account", name: "Account", owner: "Luis", score: 74, status: "Fail" },
];

export function App() {
  return (
    <ToastRegion>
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
          <a href="#tooltip">Tooltip</a>
          <a href="#popover">Popover</a>
          <a href="#toast">Toast</a>
          <a href="#table">Data table</a>
          <a href="#slider">Slider</a>
          <a href="#switch">Switch</a>
          <a href="#toolbar">Toolbar</a>
          <a href="#forms">Forms</a>
        </nav>
      </header>
      <main id="main-content" className="demo-main" tabIndex={-1}>
        <ComboboxSection />
        <DialogSection />
        <AccordionSection />
        <MenuSection />
        <TabsSection />
        <TooltipSection />
        <PopoverSection />
        <ToastSection />
        <TableSection />
        <SliderSection />
        <SwitchSection />
        <ToolbarSection />
        <FormSection />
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
    </ToastRegion>
  );
}

function SectionMeta({
  badges,
  keyboard,
}: {
  badges: string[];
  keyboard: string;
}) {
  return (
    <>
      <ul className="demo-badges">
        {badges.map((badge) => (
          <li key={badge}>{badge}</li>
        ))}
      </ul>
      <p className="demo-keyboard">
        <strong>Keyboard:</strong> {keyboard}
      </p>
    </>
  );
}

function ComboboxSection() {
  const [selected, setSelected] = useState("");
  return (
    <section className="demo-section" id="combobox" aria-labelledby="combobox-heading">
      <h2 id="combobox-heading">Combobox</h2>
      <SectionMeta
        badges={["WCAG 2.2 AA", "4.1.2 Name, Role, Value", "2.1.1 Keyboard"]}
        keyboard="Type to filter, then use arrow keys, Home, End, Enter, and Escape."
      />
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
      <SectionMeta
        badges={["WCAG 2.2 AA", "2.1.2 No Keyboard Trap", "2.4.3 Focus Order"]}
        keyboard="Tab cycles inside the dialog. Escape closes it and returns focus to the trigger."
      />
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
      <SectionMeta
        badges={["WCAG 2.2 AA", "2.1.1 Keyboard", "4.1.2 Name, Role, Value"]}
        keyboard="Enter or Space toggles a section. Up and Down arrows, Home, and End move between accordion headers."
      />
      <Disclosure summary="What is a disclosure?">
        A disclosure is a single button that shows or hides related content.
      </Disclosure>
      <h3>Accordion</h3>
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
      <SectionMeta
        badges={["WCAG 2.2 AA", "2.1.1 Keyboard", "2.4.3 Focus Order"]}
        keyboard="Open the menu, then use arrows, Home, End, letter keys, and Escape."
      />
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
      <SectionMeta
        badges={["WCAG 2.2 AA", "2.1.1 Keyboard", "4.1.2 Name, Role, Value"]}
        keyboard="Arrow keys move between tabs. In manual mode, press Enter or Space to activate the focused tab."
      />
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

function TooltipSection() {
  return (
    <section className="demo-section" id="tooltip" aria-labelledby="tooltip-heading">
      <h2 id="tooltip-heading">Tooltip</h2>
      <SectionMeta
        badges={["WCAG 2.2 AA", "1.4.13 Content on Hover or Focus"]}
        keyboard="Focus the button to show the tooltip. Press Escape to dismiss it without moving focus. The pointer can move onto the tooltip."
      />
      <Tooltip content="Saves the current draft without publishing.">
        <button type="button" className="p11y-button">
          Save draft
        </button>
      </Tooltip>
    </section>
  );
}

function PopoverSection() {
  return (
    <section className="demo-section" id="popover" aria-labelledby="popover-heading">
      <h2 id="popover-heading">Popover</h2>
      <SectionMeta
        badges={["WCAG 2.2 AA", "2.1.1 Keyboard", "1.4.10 Reflow"]}
        keyboard="Enter or Space opens the popover. Escape closes it and returns focus to the trigger. Click outside to dismiss."
      />
      <Popover label="Filters" title="Filter results" hasPopupDialog>
        <p>Choose which audit statuses to include. This panel reflows at 320 CSS pixels.</p>
        <button type="button" className="p11y-button">
          Apply filters
        </button>
      </Popover>
    </section>
  );
}

function ToastSection() {
  const { toast } = useToast();
  return (
    <section className="demo-section" id="toast" aria-labelledby="toast-heading">
      <h2 id="toast-heading">Toast and live announcements</h2>
      <SectionMeta
        badges={["WCAG 2.2 AA", "4.1.3 Status Messages", "2.2.1 Timing Adjustable", "2.5.8 Target Size"]}
        keyboard="Tab to a toast close button and press Enter or Space. Hover or focus a toast to pause auto-dismiss."
      />
      <div className="demo-actions">
        <button
          type="button"
          className="p11y-button"
          onClick={() => toast({ title: "Draft saved", description: "Your changes are stored." })}
        >
          Show saved toast
        </button>
        <button
          type="button"
          className="p11y-button p11y-button--secondary"
          onClick={() =>
            toast({
              title: "Could not save",
              description: "Check the form and try again.",
              politeness: "assertive",
            })
          }
        >
          Show error toast
        </button>
      </div>
    </section>
  );
}

function TableSection() {
  return (
    <section className="demo-section" id="table" aria-labelledby="table-heading">
      <h2 id="table-heading">Sortable data table</h2>
      <SectionMeta
        badges={["WCAG 2.2 AA", "1.3.1 Info and Relationships", "1.4.10 Reflow"]}
        keyboard="Tab to a column header button and press Enter or Space to sort. Focus the table region and use arrow keys to scroll at 320 CSS pixels."
      />
      <DataTable
        caption="Audit results"
        scrollLabel="Audit results, scrollable"
        getRowId={(row) => row.id}
        rows={audits}
        columns={[
          { id: "name", header: "Page", cell: (row) => row.name, sortValue: (row) => row.name },
          { id: "owner", header: "Owner", cell: (row) => row.owner, sortValue: (row) => row.owner },
          { id: "score", header: "Score", cell: (row) => row.score, sortValue: (row) => row.score },
          { id: "status", header: "Status", cell: (row) => row.status, sortValue: (row) => row.status },
        ]}
      />
    </section>
  );
}

function SliderSection() {
  const [volume, setVolume] = useState(40);
  const [price, setPrice] = useState<[number, number]>([20, 80]);
  return (
    <section className="demo-section" id="slider" aria-labelledby="slider-heading">
      <h2 id="slider-heading">Slider</h2>
      <SectionMeta
        badges={["WCAG 2.2 AA", "2.1.1 Keyboard", "2.5.7 Dragging Movements", "2.5.8 Target Size"]}
        keyboard="Focus a thumb, then use arrow keys, Page Up, Page Down, Home, and End. Click the track to move the value without dragging."
      />
      <Slider
        label="Volume"
        value={volume}
        onValueChange={setVolume}
        formatValueText={(value) => `${value} percent`}
      />
      <p>Current volume: {volume}</p>
      <h3>Range slider</h3>
      <RangeSlider
        label="Price"
        minLabel="Minimum price"
        maxLabel="Maximum price"
        value={price}
        onValueChange={setPrice}
        formatValueText={(value) => `£${value}`}
      />
      <p>
        Price range: £{price[0]} to £{price[1]}
      </p>
      <h3>Vertical slider</h3>
      <Slider label="Zoom" defaultValue={25} orientation="vertical" />
      <h3>Right-to-left slider</h3>
      <div dir="rtl">
        <Slider label="Seek" defaultValue={50} />
      </div>
    </section>
  );
}

function SwitchSection() {
  const [notifications, setNotifications] = useState(false);
  return (
    <section className="demo-section" id="switch" aria-labelledby="switch-heading">
      <h2 id="switch-heading">Switch</h2>
      <SectionMeta
        badges={["WCAG 2.2 AA", "1.4.1 Use of Color", "4.1.2 Name, Role, Value"]}
        keyboard="Tab to the switch and press Space or Enter to toggle it."
      />
      <Switch
        label="Email notifications"
        checked={notifications}
        onCheckedChange={setNotifications}
        onLabel="On"
        offLabel="Off"
      />
      <p>Email notifications are {notifications ? "on" : "off"}.</p>
      <Switch label="Product updates" disabled defaultChecked={false} onLabel="On" offLabel="Off" />
    </section>
  );
}

function ToolbarSection() {
  const [align, setAlign] = useState("left");
  const [lastAction, setLastAction] = useState("");
  return (
    <section className="demo-section" id="toolbar" aria-labelledby="toolbar-heading">
      <h2 id="toolbar-heading">Toolbar</h2>
      <SectionMeta
        badges={["WCAG 2.2 AA", "2.1.1 Keyboard", "2.4.3 Focus Order"]}
        keyboard="Tab into the toolbar, then use arrow keys, Home, and End. Enter or Space activates the focused control."
      />
      <Toolbar aria-label="Text formatting">
        <Toolbar.Toggle>Bold</Toolbar.Toggle>
        <Toolbar.Toggle defaultPressed>Italic</Toolbar.Toggle>
        <Toolbar.Button disabledFocusable>Underline</Toolbar.Button>
        <Toolbar.RadioGroup label="Alignment" value={align} onValueChange={setAlign}>
          <Toolbar.Radio value="left">Left align</Toolbar.Radio>
          <Toolbar.Radio value="centre">Centre align</Toolbar.Radio>
        </Toolbar.RadioGroup>
        <Toolbar.Button onClick={() => setLastAction("Clear formatting")}>
          Clear formatting
        </Toolbar.Button>
        <MenuButton
          label="More formatting"
          items={[
            { id: "comment", label: "Comment", onSelect: () => setLastAction("Comment") },
            { id: "link", label: "Insert link", onSelect: () => setLastAction("Insert link") },
          ]}
        />
      </Toolbar>
      <p>Alignment: {align}</p>
      {lastAction ? <p>Last toolbar action: {lastAction}</p> : null}
    </section>
  );
}

function FormSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [errors, setErrors] = useState<ErrorSummaryItem[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const nameError = errors.find((error) => error.fieldId === "full-name")?.message;
  const emailError = errors.find((error) => error.fieldId === "email")?.message;
  const contactError = errors.find((error) => error.fieldId === "contact")?.message;
  const topicsError = errors.find((error) => error.fieldId === "topics")?.message;

  const summaryErrors = useMemo(() => errors, [errors]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: ErrorSummaryItem[] = [];
    if (!name.trim()) {
      next.push({ fieldId: "full-name", message: "Enter your full name" });
    }
    if (!email.trim()) {
      next.push({ fieldId: "email", message: "Enter an email address" });
    }
    if (!contact) {
      next.push({ fieldId: "contact", message: "Choose a contact method" });
    }
    if (topics.length === 0) {
      next.push({ fieldId: "topics", message: "Choose at least one topic" });
    }
    setErrors(next);
    setSubmitted(next.length === 0);
    if (next.length === 0) {
      toast({ title: "Review requested", description: "We will contact you shortly." });
    }
  }

  return (
    <section className="demo-section" id="forms" aria-labelledby="forms-heading">
      <h2 id="forms-heading">Accessible forms</h2>
      <SectionMeta
        badges={["WCAG 2.2 AA", "3.3.1 Error Identification", "3.3.3 Error Suggestion", "2.5.8 Target Size"]}
        keyboard="Submit the empty form to focus the error summary. Activate a summary link to jump to the matching field."
      />
      <form onSubmit={onSubmit} noValidate>
        <ErrorSummary errors={summaryErrors} />
        <FormField
          id="full-name"
          label="Full name"
          hint="Enter your name as it should appear on the report."
          error={nameError}
        >
          <input
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </FormField>
        <FormField
          id="email"
          label="Email address"
          hint="We will only use this to send the review."
          error={emailError}
        >
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </FormField>
        <RadioGroup
          id="contact"
          legend="How should we contact you?"
          name="contact"
          hint="Choose one option."
          error={contactError}
          value={contact}
          onValueChange={setContact}
          options={[
            { value: "email", label: "Email" },
            { value: "phone", label: "Phone" },
          ]}
        />
        <CheckboxGroup
          id="topics"
          legend="Topics"
          name="topics"
          hint="Select every topic that applies."
          error={topicsError}
          values={topics}
          onValuesChange={setTopics}
          options={[
            { value: "wcag", label: "WCAG 2.2" },
            { value: "forms", label: "Accessible forms" },
          ]}
        />
        <button type="submit" className="p11y-button">
          Submit review request
        </button>
        {submitted ? <p>Thanks. Your review request is ready.</p> : null}
      </form>
    </section>
  );
}
