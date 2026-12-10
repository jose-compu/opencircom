pragma circom 2.0.0;

include "../../circuits/arithmetic.circom";

template FixedPointTestHarness() {
    signal output sum;
    signal output product;
    signal output lt;
    signal output div0Q;
    signal output div6Q;
    signal output div64Q;

    signal input addA;
    signal input addB;
    signal input mulA;
    signal input mulB;
    signal input mulQ;
    signal input mulR;
    signal input mul1A;
    signal input mul1B;
    signal input mul1Q;
    signal input mul1R;
    signal input cmpA;
    signal input cmpB;
    signal input bal;
    signal input next;
    signal input amt;
    signal input div0A;
    signal input div0B;
    signal input div0Qin;
    signal input div0Rin;
    signal input div6A;
    signal input div6B;
    signal input div6Qin;
    signal input div6Rin;
    signal input div64A;
    signal input div64B;
    signal input div64Qin;
    signal input div64Rin;

    component add = FixedPointAdd(32, 6);
    add.a <== addA;
    add.b <== addB;
    sum <== add.sum;

    component mul = FixedPointMul(32, 6);
    mul.a <== mulA;
    mul.b <== mulB;
    mul.q <== mulQ;
    mul.r <== mulR;
    product <== mul.quotient;

    component mul1 = FixedPointMul(32, 1);
    mul1.a <== mul1A;
    mul1.b <== mul1B;
    mul1.q <== mul1Q;
    mul1.r <== mul1R;

    component cmp = FixedPointCompare(32, 6);
    cmp.a <== cmpA;
    cmp.b <== cmpB;
    lt <== cmp.lt;

    component div0 = FixedPointDiv(32, 0);
    div0.a <== div0A;
    div0.b <== div0B;
    div0.q <== div0Qin;
    div0.r <== div0Rin;
    div0Q <== div0.quotient;

    component div6 = FixedPointDiv(32, 6);
    div6.a <== div6A;
    div6.b <== div6B;
    div6.q <== div6Qin;
    div6.r <== div6Rin;
    div6Q <== div6.quotient;

    component div64 = FixedPointDiv(64, 18);
    div64.a <== div64A;
    div64.b <== div64B;
    div64.q <== div64Qin;
    div64.r <== div64Rin;
    div64Q <== div64.quotient;

    component strictBal = StrictNum2Bits(32);
    strictBal.in <== bal;
    component strictNext = StrictNum2Bits(32);
    strictNext.in <== next;
    component strictAmt = StrictNum2Bits(32);
    strictAmt.in <== amt;
    next + amt === bal;
}

component main = FixedPointTestHarness();