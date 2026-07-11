import { describe } from "vitest";

import { componentPropsType } from "./component-props-type.js";
import { createRuleTester } from "./test-utils.js";

const ruleTester = createRuleTester();

describe("component-props-type", () => {
  ruleTester.run("component-props-type", componentPropsType, {
    valid: [
      {
        code: `
          interface ButtonProps extends React.ComponentProps<"button"> {
            variant: "primary" | "secondary";
          }
        `,
      },
      {
        code: `
          interface InputProps extends React.ComponentPropsWithoutRef<"input"> {
            label: string;
          }
        `,
      },
      {
        code: `
          type ButtonProps = React.ComponentProps<"button"> & {
            variant: "primary" | "secondary";
          };
        `,
      },
      {
        code: `
          function Button(props: React.ComponentProps<"button"> & { variant: string }) {
            return <button {...props} />;
          }
        `,
      },
      {
        code: `
          const Input = (props: React.ComponentPropsWithoutRef<"input"> & { label: string }) => {
            return <input {...props} />;
          };
        `,
      },
      // Non-component types are ignored.
      {
        code: `
          interface ApiConfig {
            baseUrl: string;
            timeout: number;
          }
        `,
      },
      // Non-component functions are ignored.
      {
        code: `
          function processData(props: { data: string }) {
            return props.data.toUpperCase();
          }
        `,
      },
      // Components without a props parameter are ignored.
      {
        code: `
          function Header() {
            return <h1>Hello</h1>;
          }
        `,
      },
    ],
    invalid: [
      {
        code: `
          interface ButtonProps {
            variant: "primary" | "secondary";
            onClick: () => void;
          }
        `,
        errors: [{ messageId: "useComponentPropsType" }],
      },
      {
        code: `
          type ButtonProps = {
            variant: "primary" | "secondary";
            onClick: () => void;
          };
        `,
        errors: [{ messageId: "useComponentPropsType" }],
      },
      {
        code: `
          function Button(props: { variant: string; onClick: () => void }) {
            return <button onClick={props.onClick}>{props.variant}</button>;
          }
        `,
        errors: [{ messageId: "useComponentPropsType" }],
      },
      {
        code: `
          const Input = (props: { label: string; value: string }) => {
            return <div><label>{props.label}</label><input value={props.value} /></div>;
          };
        `,
        errors: [{ messageId: "useComponentPropsType" }],
      },
      {
        code: `
          interface CardProps extends HTMLDivElement {
            title: string;
            content: string;
          }
        `,
        errors: [{ messageId: "useComponentPropsType" }],
      },
    ],
  });
});
