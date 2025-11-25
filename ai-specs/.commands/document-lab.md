# Document Lab Command

## Description

Creates comprehensive documentation for a laboratory, including README, code comments, and learning materials.

## Usage

```
/document-lab LAB-XXX-name
```

## Parameters

- `LAB-XXX-name`: Lab identifier with completed implementation (e.g., LAB-001-hello-world)

## Purpose

This command ensures the laboratory is fully documented with clear instructions, explanations, and learning materials for future users.

## Prerequisites

- Implementation plan exists
- BPMN diagram is complete and deployed
- Workers are implemented and tested
- All tests pass
- Deployment scripts exist and work
- Lab has been verified in Operate

## Workflow

When this command is invoked:

### 1. Verify Prerequisites

Check that all previous phases are complete:
- Planning ✓
- Design ✓
- Implementation ✓
- Testing ✓
- Deployment ✓

### 2. Create Lab README

Create `labs/[category]/LAB-XXX-name/README.md`:

```markdown
# LAB-XXX: [Lab Name]

## 🎯 Learning Objectives

By completing this lab, you will learn:
- Learning objective 1
- Learning objective 2
- Learning objective 3
- Learning objective 4

## 📖 Scenario

[Describe the real-world business scenario this lab implements]

Example:
> In this lab, you'll implement an order fulfillment process for an e-commerce platform. The process handles order validation, inventory checking, payment processing, and shipping coordination.

## 🏗️ Architecture

### BPMN Overview

![BPMN Diagram](./diagram/workflow.png)

**Process ID**: `[process-id]`

### Process Flow

1. **Start**: Order received
2. **Validate Order**: Check order data completeness
3. **Check Inventory**: Verify items are in stock
4. **Gateway**: Inventory available?
   - Yes → Process Payment
   - No → Notify Out of Stock → End
5. **Process Payment**: Charge customer
6. **Gateway**: Payment successful?
   - Yes → Ship Order
   - No → Handle Payment Failure → End
7. **Ship Order**: Create shipping label
8. **End**: Order completed

### Workers

| Worker | Task Type | Purpose |
|--------|-----------|---------|
| ValidateOrder | `validate-order` | Validates order data |
| CheckInventory | `check-inventory` | Verifies stock availability |
| ProcessPayment | `process-payment` | Charges customer payment |
| ShipOrder | `ship-order` | Creates shipping label |

### Error Handling

| Error Code | Thrown By | Handling |
|------------|-----------|----------|
| `VALIDATION_ERROR` | ValidateOrder | Display error to user |
| `INSUFFICIENT_STOCK` | CheckInventory | Notify customer, end process |
| `PAYMENT_DECLINED` | ProcessPayment | Offer alternative payment |

## 🚀 Getting Started

### Prerequisites

- Camunda 8 running locally
- Node.js 20+
- Lab dependencies installed

### 1. Install Dependencies

```bash
cd labs/[category]/LAB-XXX-name
npm install
```

### 2. Start Camunda 8

```bash
# From project root
npm run infra:up

# Verify services
npm run infra:ps
```

### 3. Deploy Workflow

```bash
npm run deploy
```

Expected output:
```
✓ Deployment successful!
   Process ID: [process-id]
   Version: 1
```

### 4. Run Tests

```bash
# Unit tests
npm run test:unit

# Integration tests (requires Camunda 8)
npm run test:integration

# All tests with coverage
npm run test:coverage
```

Expected: All tests pass, coverage >90%

### 5. Start Workers

```bash
npm run dev
```

Expected output:
```
✓ Workers started
   - validate-order
   - check-inventory
   - process-payment
   - ship-order
```

### 6. Create Process Instance

In a new terminal:

```bash
npm run start-instance
```

### 7. Monitor in Operate

1. Open http://localhost:8081
2. Login: demo/demo
3. Go to "Instances"
4. Find your instance
5. Watch it progress through the flow

## 📚 Code Structure

```
LAB-XXX-name/
├── diagram/
│   ├── workflow.bpmn          # BPMN diagram
│   ├── workflow.png           # Visual reference
│   └── README.md              # BPMN documentation
├── src/
│   ├── index.ts               # Main entry point
│   ├── workers/               # Worker implementations
│   │   ├── validate-order.ts
│   │   ├── check-inventory.ts
│   │   ├── process-payment.ts
│   │   └── ship-order.ts
│   ├── services/              # Business logic
│   │   ├── order-service.ts
│   │   ├── inventory-service.ts
│   │   └── payment-service.ts
│   └── types/                 # TypeScript types
│       └── order.types.ts
├── test/
│   ├── unit/                  # Unit tests
│   │   ├── workers/
│   │   └── services/
│   └── integration/           # Integration tests
│       └── workflow.test.ts
├── deployment/
│   ├── deploy.ts              # Deployment script
│   └── README.md              # Deployment guide
├── scripts/
│   ├── start-instance.ts      # Start test instance
│   └── check-health.ts        # Health check
├── package.json
├── tsconfig.json
└── README.md                  # This file
```

## 🧪 Testing

### Unit Tests

Test individual workers and services:

```bash
npm run test:unit
```

Coverage targets:
- Branches: 90%+
- Functions: 90%+
- Lines: 90%+
- Statements: 90%+

### Integration Tests

Test complete workflow:

```bash
# Start Camunda 8 first
npm run infra:up

# Run integration tests
npm run test:integration
```

Tests verify:
- Happy path completion
- Error paths and boundaries
- Gateway conditions
- Variable transformations

## 🔍 Key Concepts

### 1. [Concept 1]

[Explanation of the first key concept demonstrated in this lab]

Example:
> **Service Tasks**: Service tasks represent work performed by external workers. In this lab, each validation, check, or action is a service task that's executed by a Node.js worker.

### 2. [Concept 2]

[Explanation of second key concept]

### 3. [Concept 3]

[Explanation of third key concept]

## 💡 Tips and Best Practices

- **Tip 1**: [Practical tip from this lab]
- **Tip 2**: [Another useful tip]
- **Tip 3**: [Best practice demonstrated]

## 🐛 Troubleshooting

### Workers Not Processing Jobs

**Symptoms**: Instance stuck in Operate, workers not logging activity

**Solutions**:
1. Verify workers are running: `npm run dev`
2. Check task types match BPMN
3. Verify Zeebe connection: `npm run check-health`
4. Check worker logs for errors

### Tests Failing

**Symptoms**: `npm test` shows failures

**Solutions**:
1. Ensure dependencies installed: `npm install`
2. Check TypeScript compiles: `npm run build`
3. Review test output for specific failures
4. For integration tests, verify Camunda 8 is running

### Deployment Fails

**Symptoms**: `npm run deploy` errors

**Solutions**:
1. Check Camunda 8 is running: `npm run infra:ps`
2. Verify BPMN is valid (open in Camunda Modeler)
3. Check Zeebe logs: `npm run infra:logs`

### Instance Has Incident

**Symptoms**: Red incident indicator in Operate

**Solutions**:
1. Click incident to see error message
2. Check relevant worker logs
3. Fix the issue in code
4. Redeploy: `npm run deploy`
5. Retry incident in Operate

## 📖 Further Reading

- [BPMN 2.0 Documentation](https://docs.camunda.io/docs/components/modeler/bpmn/)
- [Zeebe Job Workers](https://docs.camunda.io/docs/components/concepts/job-workers/)
- [Related concept from Camunda docs]

## 🎓 What's Next?

After completing this lab:
- Try modifying the workflow
- Add a new service task
- Implement additional error handling
- Move to the next lab: [LAB-XXX+1-name]

## 📝 Notes

[Any additional notes, caveats, or considerations specific to this lab]

---

**Difficulty**: [Beginner/Intermediate/Advanced]
**Estimated Time**: [X minutes/hours]
**Category**: [BPMN Basics/Service Tasks/Human Tasks/Advanced Patterns]
```

### 3. Add Code Comments

Review all source files and add comments where needed:

#### Worker Files

```typescript
/**
 * ValidateOrder Worker
 *
 * Validates incoming order data to ensure all required fields are present
 * and values are within acceptable ranges.
 *
 * Input Variables:
 * - orderId: string - Unique order identifier
 * - customerId: string - Customer identifier
 * - items: OrderItem[] - Array of order items
 * - totalAmount: number - Total order amount
 *
 * Output Variables:
 * - validationPassed: boolean - Whether validation succeeded
 *
 * BPMN Errors:
 * - VALIDATION_ERROR: When required fields are missing or invalid
 */
export function createValidateOrderWorker(
  client: ZBClient,
  orderService: OrderService = new OrderService()
) {
  // Worker implementation...
}
```

#### Service Files

```typescript
/**
 * OrderService
 *
 * Handles order-related business logic including validation,
 * processing, and status management.
 */
export class OrderService {
  /**
   * Validates order data
   *
   * @param order - Order data to validate
   * @returns Validation result with any errors
   * @throws Never throws - returns validation errors in result
   */
  async validateOrder(order: Order): Promise<ValidationResult> {
    // Implementation...
  }
}
```

### 4. Update BPMN Diagram Documentation

Ensure `diagram/README.md` is complete with:
- Process overview
- All variables documented
- All task types listed
- Error handling explained
- Gateway conditions detailed

### 5. Create Quick Reference

Create `QUICK_REFERENCE.md`:

```markdown
# Quick Reference - LAB-XXX

## Commands

```bash
npm install              # Install dependencies
npm run deploy          # Deploy workflow to Zeebe
npm run dev             # Start workers
npm run start-instance  # Create test instance
npm test                # Run all tests
npm run test:coverage   # Run tests with coverage
```

## URLs

- Operate: http://localhost:8081 (demo/demo)
- Tasklist: http://localhost:8082 (demo/demo)

## Task Types

- `validate-order` → ValidateOrderWorker
- `check-inventory` → CheckInventoryWorker
- `process-payment` → ProcessPaymentWorker
- `ship-order` → ShipOrderWorker

## Process Variables

### Input
```json
{
  "orderId": "ORD-001",
  "customerId": "CUST-123",
  "items": [...],
  "totalAmount": 99.99
}
```

### Output
```json
{
  "validationPassed": true,
  "paymentId": "PAY-456",
  "trackingNumber": "TRK-789"
}
```

## Error Codes

- `VALIDATION_ERROR` - Invalid order data
- `INSUFFICIENT_STOCK` - Items not available
- `PAYMENT_DECLINED` - Payment failed
```

### 6. Add Examples

Create `examples/` directory with sample data:

#### examples/valid-order.json
```json
{
  "orderId": "ORD-001",
  "customerId": "CUST-123",
  "items": [
    {
      "sku": "ITEM-001",
      "quantity": 2,
      "price": 29.99
    }
  ],
  "totalAmount": 59.98,
  "shippingAddress": {
    "street": "123 Main St",
    "city": "San Francisco",
    "state": "CA",
    "zip": "94105"
  }
}
```

#### examples/invalid-order.json
```json
{
  "orderId": "",
  "items": [],
  "totalAmount": -10
}
```

### 7. Update Root Documentation

If this is a new lab category, update the main README.md to include it in the learning path.

### 8. Create Video/Screenshot Guides (Optional)

If applicable:
- Take screenshots of Operate showing the process
- Annotate screenshots to highlight key points
- Save to `docs/screenshots/`

### 9. Review Documentation Checklist

Verify all documentation is complete:

- [ ] Main README.md with clear instructions
- [ ] BPMN diagram documentation
- [ ] Code comments on all workers and services
- [ ] Quick reference guide
- [ ] Example data files
- [ ] Troubleshooting section
- [ ] Learning objectives clearly stated
- [ ] All URLs and credentials documented
- [ ] Testing instructions included
- [ ] Related concepts explained
- [ ] Next steps provided

### 10. Final Quality Check

Run through the lab as a new user would:

1. Follow README instructions step-by-step
2. Verify all commands work
3. Check that examples run
4. Ensure troubleshooting helps solve common issues
5. Confirm learning objectives are met

## Output

The command should output:
```
📝 Documentation Created

✓ Main README with learning objectives
✓ Code comments added to all files
✓ BPMN documentation complete
✓ Quick reference guide created
✓ Example data files added
✓ Troubleshooting guide included

Documentation Files:
   README.md
   QUICK_REFERENCE.md
   diagram/README.md
   deployment/README.md
   test/README.md
   examples/valid-order.json
   examples/invalid-order.json

Quality Checks:
   ✓ All prerequisites documented
   ✓ Step-by-step instructions clear
   ✓ Commands tested and working
   ✓ Troubleshooting comprehensive
   ✓ Learning objectives explicit

🎉 LAB-XXX is complete and ready to use!

Next Steps:
1. Review all documentation
2. Test lab from user perspective
3. Update main README if needed
4. Share with others!
```

## Standards to Follow

- `ai-specs/specs/documentation-standards.mdc`
- `ai-specs/specs/base-standards.mdc`
- English-only documentation
- Clear, beginner-friendly language

## Related Commands

- `/deploy-workflow` - Previous step
- `/plan-lab` - Start next lab

## Best Practices

- Write for beginners, explain concepts
- Provide clear step-by-step instructions
- Include troubleshooting for common issues
- Add examples and sample data
- Test all commands before documenting
- Use consistent formatting
- Include visual aids when helpful

## Troubleshooting

**Issue**: README too complex
- **Solution**: Simplify language, add more examples

**Issue**: Missing information
- **Solution**: Review plan, ensure all aspects covered

**Issue**: Instructions unclear
- **Solution**: Test instructions as new user would

## Notes

- Documentation is crucial for learning value
- Clear docs make labs reusable
- Good documentation demonstrates professionalism
- Examples help users understand quickly
- Troubleshooting saves time and frustration
