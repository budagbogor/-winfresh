import React, { SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement>;

export interface StepProps {
  number: number;
  title: string;
  children: React.ReactNode;
}