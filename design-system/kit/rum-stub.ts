// kit.js renders components in mocks, never reports to CloudWatch RUM: this
// stands in for aws-rum-web (about 270 KB) so `initRum` stays a no-op there.
/* oxlint-disable eslint/class-methods-use-this -- it mirrors aws-rum-web's class; its methods do nothing on purpose. */
export class AwsRum {
  addSessionAttributes(): void {}
  enable(): void {}
  recordError(): void {}
  recordEvent(): void {}
  recordPageView(): void {}
}
