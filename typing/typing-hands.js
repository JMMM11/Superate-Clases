/* Guía de manos en SVG de solo líneas (estilo TypingClub), calcada del dibujo de las manos
   vistas desde arriba: contornos, uñas y pliegues de nudillos. Cada dedo es un <path> propio
   con id y data-finger (0–9, el mismo índice que usa typing.js).
   El dibujo vive en coordenadas de la imagen original (1144 × 864) y se escala sobre las
   teclas reales del DOM, así que sigue alineado al cambiar el tamaño de la ventana.
   Modos: "over" (sobre el teclado), "below" (manos compactas debajo) y "off". */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const states = new WeakMap();
  // Trazos calcados del dibujo (coordenadas de la imagen 1144 × 864). Cada dedo lleva su contorno completo:
  // las líneas que dos dedos comparten están en ambos, así al separarse ninguno queda abierto.
  const DRAWING = {
    "izq-base": "M188 605C187.8 605.2 187.2 605.3 187 606C186.8 606.7 187 608.5 187 609 M443 742C442.4 741 440.2 738.2 439.2 736C438.2 733.8 437.2 736 437 729C436.8 722 437.5 704.2 438 694C438.5 683.8 439.5 672.5 440 668C440.5 663.5 440.8 667.2 441 667 M491 668C490.8 672.5 490.5 687.3 490 695C489.5 702.7 488.3 707.8 488 714C487.7 720.2 487.7 725.8 488 732C488.3 738.2 489.7 743.5 490 751C490.3 758.5 490.2 771.3 490 777C489.8 782.7 490.6 781 488.6 785C486.6 789 484.8 792.5 478.2 801C471.6 809.5 456.7 825.8 448.8 836C440.9 846.2 434 857.7 431 862 M139 862C138.3 855 135.7 832.3 135 820C134.3 807.7 134.5 799.2 135 788C135.5 776.8 137.5 768.3 138 753C138.5 737.7 137.2 709.2 138 696C138.8 682.8 140.2 682.7 142.6 674C145 665.3 149.8 652.7 152.4 644C155 635.3 156.8 628.8 158.2 622C159.6 615.2 160.5 606.2 161 603 M350 622C350.5 621.3 351.5 621 352.8 618C354.1 615 357.1 606.3 358 604",
    "izq-menique": "M189 604C189.9 602.2 193.3 596.3 194.6 593C195.9 589.7 196.6 588.8 197 584C197.4 579.2 196.7 572.2 197 564C197.3 555.8 198 543.7 199 535C200 526.3 201.5 518 202.8 512C204.1 506 204.3 504.2 206.6 499C208.9 493.8 208.5 492.2 216.6 481C224.7 469.8 248.6 440.2 255 432 M237 493C235.5 493 231.3 492.5 228 493C224.7 493.5 218.8 495.5 217 496 M161 602C161.7 599.3 163.4 594.8 165.2 586C167 577.2 169.1 560.8 171.8 549C174.5 537.2 177.9 530 181.2 515C184.5 500 188.8 472.2 191.8 459C194.8 445.8 197 441 199.2 436C201.4 431 203.4 432 205 429.2C206.6 426.4 207.7 421.7 209 419C210.3 416.3 211.8 414.4 213 413C214.2 411.6 214.5 411.5 216 410.8C217.5 410.1 220 409.2 222 409C224 408.8 226.3 409.2 228 409.6C229.7 410 230 410 232 411.4C234 412.8 236.7 414.4 240 418C243.3 421.6 250 430.5 252 433 M204 432C204.2 432.2 204.7 432 205 433C205.3 434 204.9 436.6 205.6 438C206.3 439.4 206.6 440.5 209 441.2C211.4 441.9 217.5 442 220 442C222.5 442 222.8 441.4 224 441C225.2 440.6 226 440.2 227 439.4C228 438.6 228.9 437.7 229.8 436C230.7 434.3 231.5 432.2 232.2 429C232.9 425.8 233.7 419 234 417",
    "izq-anular": "M191 601C191.7 599.3 194.4 593.8 195.4 591C196.4 588.2 196.6 591.5 197 584C197.4 576.5 197 558 198 546C199 534 201.1 520.5 202.8 512C204.5 503.5 205.9 500.2 208.2 495C210.5 489.8 209.8 490.2 216.6 481C223.4 471.8 243.2 447.8 249.2 440C255.2 432.2 249.5 437.5 252.8 434C256.1 430.5 264.7 422.5 269 419C273.3 415.5 275.4 415.6 278.6 413.2C281.8 410.8 284.9 406.6 288 404.6C291.1 402.6 293.8 401.5 297 401C300.2 400.5 304.3 400.9 307 401.4C309.7 401.9 311.4 403.1 313 404C314.6 404.9 315.9 406 316.8 407C317.7 408 318.3 408.9 318.4 410C318.5 411.1 318.7 411.6 317.6 413.6C316.5 415.6 313.8 420.1 312 421.8C310.2 423.5 309.5 423.6 307 424C304.5 424.4 301.2 424.5 297 424C292.8 423.5 284.9 421.9 282 421.2C279.1 420.5 280.3 420.8 279.6 419.8C278.9 418.8 278.3 415.8 278 415 M265 603C265.9 600.7 267.1 601 270.2 589C273.3 577 279.7 546 283.6 531C287.5 516 290.8 507.3 293.6 499C296.4 490.7 298.8 485.3 300.6 481C302.4 476.7 301.6 477.3 304.6 473C307.6 468.7 315 458.7 318.4 455C321.8 451.3 323.9 451.7 325 451 M251 497C248.8 496.3 241.8 493.7 238 493C234.2 492.3 231.5 492.5 228 493C224.5 493.5 218.8 495.5 217 496 M320 451C320.8 447.7 324.4 436.5 325 431C325.6 425.5 324.1 421 323.4 418C322.7 415 321.6 413.8 321 413C320.4 412.2 320.2 413 320 413",
    "izq-medio": "M267 599C267.7 596.7 268.4 596.3 271.2 585C274 573.7 279.9 545.3 283.6 531C287.3 516.7 290.8 507.3 293.6 499C296.4 490.7 298.8 485.3 300.6 481C302.4 476.7 301.6 477.3 304.6 473C307.6 468.7 314.8 458.7 318.4 455C322 451.3 324.2 451.9 326 450.6C327.8 449.3 328.3 449.9 329.4 447C330.5 444.1 330.9 438.2 332.6 433C334.3 427.8 337.6 419.3 339.4 416C341.2 412.7 341.6 413.1 343.2 413.4C344.8 413.7 345.2 416.7 349 417.6C352.8 418.5 361 418.3 366 419C371 419.7 376.2 421.7 379 422C381.8 422.3 381.7 421.7 383 420.8C384.3 419.9 386.1 417.9 386.8 416.6C387.5 415.3 387.5 414.1 387.4 413C387.3 411.9 387.6 411.6 386.4 410C385.2 408.4 382.2 405 380 403.4C377.8 401.8 375.7 401.3 373 400.6C370.3 399.9 366.8 399.2 364 399C361.2 398.8 358.3 399.1 356 399.6C353.7 400.1 351.5 401.1 350 402.2C348.5 403.3 348 404.4 347.2 406C346.4 407.6 345.4 411 345 412 M355 485C353.3 484 348 480.5 345 479.2C342 477.9 340 477.5 337 477C334 476.5 330.3 475.8 327 476C323.7 476.2 318.7 477.7 317 478 M320 451L325 429 M358 603C358.5 601.2 360.8 595.2 361 592C361.2 588.8 358.4 589.8 359 584C359.6 578.2 361 570.8 364.8 557C368.6 543.2 377.6 512.8 381.6 501C385.6 489.2 386 493.5 388.6 486C391.2 478.5 395.4 462.2 397 456C398.6 449.8 398 453.3 398 449C398 444.7 397.8 434.3 397.2 430C396.6 425.7 396 425.2 394.6 423C393.2 420.8 389.9 418 389 417 M386 517C382.6 528.3 370 572.8 365.8 585C361.6 597.2 361.8 589.2 361 590",
    "izq-indice": "M462 421C461.8 421.2 461.3 420.8 461 422C460.7 423.2 461.1 426.1 460.4 428C459.7 429.9 459.2 432.3 457 433.6C454.8 434.9 450 435.8 447 436C444 436.2 442.2 435.6 439 435C435.8 434.4 430.5 433.2 428 432.2C425.5 431.2 425 430 424.2 429C423.4 428 423.2 428.5 423 426C422.8 423.5 422 417.1 423 414C424 410.9 426.8 409 429 407.4C431.2 405.8 433.5 405 436 404.4C438.5 403.8 441.2 403.5 444 404C446.8 404.5 450.3 405.7 453 407.2C455.7 408.7 457.5 410.2 460 413C462.5 415.8 466.4 421.2 468.2 424C470 426.8 469.8 426.8 470.6 430C471.4 433.2 472.3 437.3 473 443C473.7 448.7 474.8 457.8 475 464C475.2 470.2 475.2 472.8 474 480C472.8 487.2 469.2 498.5 468 507C466.8 515.5 468 522.2 467 531C466 539.8 463 552 462 560C461 568 461.9 574.5 461 579C460.1 583.5 457.9 583 456.6 587C455.3 591 453.6 600.3 453 603 M444 520C442.7 519 438.8 515.8 436 514.2C433.2 512.6 429.7 511.5 427 510.6C424.3 509.7 423.2 509.3 420 509C416.8 508.7 410 509 408 509 M360 597C360.2 596.2 361.2 593.5 361 592C360.8 590.5 359.3 588.7 359 588 M422 415C421.1 415.8 418.3 417.2 416.8 420C415.3 422.8 414.1 426.7 412.8 432C411.5 437.3 410 444.7 409 452C408 459.3 407.6 471 407 476C406.4 481 408.9 475.5 405.6 482C402.3 488.5 392 504.2 387.2 515C382.4 525.8 380.2 535.3 376.6 547C373 558.7 368.4 577.8 365.8 585C363.2 592.2 361.8 589.2 361 590",
    "izq-pulgar": "M441 666C441 665 440.5 664 441 660C441.5 656 442.5 649.7 444 642C445.5 634.3 447.9 622.7 449.8 614C451.7 605.3 453.7 595.8 455.6 590C457.5 584.2 460.1 580.8 461 579 M491 667C491.2 665.3 492 659.1 492 657C492 654.9 492.7 655.5 491 654.2C489.3 652.9 484.7 650.2 482 649C479.3 647.8 476.2 647.3 475 647 M461 583C462.2 584.2 463.9 582.7 468.4 590C472.9 597.3 484 619 487.8 627C491.6 635 490.3 633.8 491 638C491.7 642.2 491.8 649.7 492 652",
    "der-base": "M803 613C803.2 612.8 804.3 612.8 804 612C803.7 611.2 802.2 610 801.2 608C800.2 606 798.5 601.3 798 600 M718 632C717.8 631.8 717.8 636.3 717 631C716.2 625.7 713.7 605.2 713 600 M919 600C919.2 603 918.6 609.8 920 618C921.4 626.2 925.5 641 927.2 649C928.9 657 929.4 657.2 930 666C930.6 674.8 930.3 689.3 931 702C931.7 714.7 933.2 715.3 934 742C934.8 768.7 935.7 842 936 862 M657 863C656.3 862.6 654.2 861.8 653 860.8C651.8 859.8 656.1 865.6 649.8 857C643.5 848.4 623.9 820.5 615.2 809C606.5 797.5 601.1 792.5 597.6 788C594.1 783.5 595.4 784.7 594.2 782C593 779.3 591.5 775.2 590.6 772C589.7 768.8 589.3 769.7 589 763C588.7 756.3 589.2 738.2 589 732C588.8 725.8 590.4 734.5 588 726C585.6 717.5 577.6 692.3 574.8 681C572 669.7 571.6 661.8 571 658 M632 772C632.5 768.8 633.6 759 634.8 753C636 747 639.2 749.2 639.2 736C639.2 722.8 635.7 687 635 674C634.3 661 635 660.7 635 658",
    "der-pulgar": "M569 534C570.1 535.2 574.1 539.2 575.6 541C577.1 542.8 576.9 542.7 577.8 545C578.7 547.3 580.3 551.3 581.2 555C582.1 558.7 583.1 563.5 583 567C582.9 570.5 581.6 574.1 580.6 576C579.6 577.9 578.5 578.1 577 578.6C575.5 579.1 573.3 580 571.8 579.2C570.3 578.4 570 578.5 568.2 574C566.4 569.5 562.3 558 560.8 552C559.3 546 559 540.8 559 538C559 535.2 559.7 535.8 561 535.2C562.3 534.6 564.5 535.1 567 534.4C569.5 533.7 573.3 531.6 576 531C578.7 530.4 580.8 530.7 583 531C585.2 531.3 585.5 530.8 589 532.6C592.5 534.4 599.2 537.8 604 542C608.8 546.2 615 554.9 618 557.6C621 560.3 621.2 558.1 622 558C622.8 557.9 622.8 557.2 623 557 M570 657C569.3 654 566.7 644.2 566 639C565.3 633.8 565.3 631.8 566 626C566.7 620.2 569.2 611.5 570 604C570.8 596.5 570.8 584.8 571 581 M586 638L570 647 M635 657C635 655 635.5 650.7 635 645C634.5 639.3 634.3 637.2 632 623C629.7 608.8 622.8 570.5 621 560",
    "der-indice": "M690 412C689.8 412.2 688.8 408 689 413C689.2 418 690.7 434.5 691 442C691.3 449.5 690.8 454.2 691 458C691.2 461.8 691.2 462.5 692 465C692.8 467.5 694.8 467.8 696 473C697.2 478.2 698.8 490.5 699 496C699.2 501.5 696.4 497.8 697.4 505.8C698.4 513.8 702.6 528.6 705 544C707.4 559.4 710.8 589 712 598 M617 557C617.6 557.2 619.5 558.2 620.4 558C621.3 557.8 622.3 561.2 622.4 556C622.5 550.8 620.9 535 621 527C621.1 519 622.7 519.8 623 508C623.3 496.2 622.7 468.3 623 456C623.3 443.7 624.1 440.5 625 434C625.9 427.5 627.4 421.2 628.6 417C629.8 412.8 631.1 410.5 632.2 409C633.3 407.5 634.4 407.6 635.2 407.8C636 408 636.4 407.8 637 410C637.6 412.2 637.8 418.4 638.8 421C639.8 423.6 640.6 424.5 643 425.8C645.4 427.1 650 428.5 653 429C656 429.5 658.7 429.2 661 429C663.3 428.8 665.2 428.3 667 427.6C668.8 426.9 670.5 425.9 671.6 424.8C672.7 423.7 673.2 424.6 673.6 421C674 417.4 673.9 406 674 403 M636 406C636.5 405 637.7 401.6 639 400C640.3 398.4 642 397.3 644 396.2C646 395.1 648.5 394.1 651 393.6C653.5 393.1 655.7 392.4 659 393C662.3 393.6 667.5 395.4 671 397.2C674.5 399 677.2 401.4 680 404C682.8 406.6 686.7 411.5 688 413 M678 510C675.7 509.7 668.3 507.9 664 508C659.7 508.1 656 509.3 652 510.6C648 511.9 642 515.1 640 516 M628 599C627.8 598.8 627.7 602.2 627 598C626.3 593.8 625 580.3 624 574C623 567.7 621.5 562.3 621 560 M691 468C690.7 468.8 689.3 469.8 689 473C688.7 476.2 688.3 482.5 689 487C689.7 491.5 691.8 497.3 693 500C694.2 502.7 695.5 502.5 696 503",
    "der-medio": "M798 598C797 593 793.7 580.7 792 568C790.3 555.3 790.6 538 788 522C785.4 506 779.2 482.8 776.2 472C773.2 461.2 773 463 770.2 457C767.4 451 761.6 442 759.4 436C757.2 430 758 424.7 757 421C756 417.3 754.3 416.7 753.4 414C752.5 411.3 752.4 407.8 751.4 405C750.4 402.2 749.8 399.6 747.6 397C745.4 394.4 740.9 391.3 738 389.4C735.1 387.5 733.8 386.3 730 385.6C726.2 384.9 718.2 385 715 385C711.8 385 712.8 385.3 711 385.8C709.2 386.3 705.8 387.3 704 388.2C702.2 389.1 701.8 388.9 700 391C698.2 393.1 694.6 397.7 693 401C691.4 404.3 691.6 409.2 690.4 411C689.2 412.8 686.7 411.8 686 412 M689 414C689.3 418.7 690.7 434.7 691 442C691.3 449.3 690.8 454.2 691 458C691.2 461.8 691.2 462.5 692 465C692.8 467.5 694.8 467.8 696 473C697.2 478.2 698.8 490.5 699 496C699.2 501.5 696.6 498.8 697.4 505.8C698.2 512.8 701.6 522.6 704 538C706.4 553.4 710.5 587.8 712 598C713.5 608.2 712.8 598.8 713 599 M760 413L757 418 M741 395C741 395.8 741.3 398.8 740.8 400C740.3 401.2 742.1 401.5 738 402C733.9 402.5 721.8 402.5 716 403C710.2 403.5 705.8 404.9 703 405C700.2 405.1 700.2 404.6 699.2 403.6C698.2 402.6 697.4 399.8 697 399 M763 486C760.3 485.5 751.8 483.1 747 483C742.2 482.9 737.7 484.6 734 485.6C730.3 486.6 726.5 488.4 725 489",
    "der-anular": "M798 599C797 593.8 793.7 580.8 792 568C790.3 555.2 790.5 537.3 788 522C785.5 506.7 779.6 485.5 777.2 476C774.8 466.5 776.8 471.7 773.8 465C770.8 458.3 762.2 443.3 759.4 436C756.6 428.7 757.9 424.5 757 421C756.1 417.5 754.5 416 754 415 M757 418C759 414.7 766.3 401.8 769 398C771.7 394.2 770.7 396 773 395C775.3 394 780 392.2 783 392C786 391.8 788 392.4 791 393.6C794 394.8 797.3 396.3 801 399C804.7 401.7 809.4 405.8 813 410C816.6 414.2 820 420.7 822.4 424C824.8 427.3 826.3 427.3 827.6 429.8C828.9 432.3 828.2 434.1 830.2 439C832.2 443.9 836.4 451.2 839.8 459C843.2 466.8 847.5 477.5 850.4 486C853.3 494.5 855.1 500.2 857.2 510C859.3 519.8 861.5 530.2 863 545C864.5 559.8 865.5 590 866 599 M765 406C766.5 407.7 771.5 414.4 774 416.4C776.5 418.4 777.2 417.7 780 418C782.8 418.3 787.4 418.6 791 418C794.6 417.4 799.8 415.6 801.8 414.6C803.8 413.6 803 413.8 803 412C803 410.2 802.2 405.3 802 404 M846 497C844 496.5 839 494 834 494C829 494 819 496.5 816 497",
    "der-menique": "M888 516C888.2 515.8 887 515.2 889 515C891 514.8 897.2 514.7 900 515C902.8 515.3 905 516.7 906 517 M866 599C865.5 590 864.5 559.8 863 545C861.5 530.2 859.3 519.8 857.2 510C855.1 500.2 853.3 494.5 850.4 486C847.5 477.5 843.2 467 839.8 459C836.4 451 831.7 442.7 829.8 438C827.9 433.3 827.5 434.8 828.4 431C829.3 427.2 833.2 418.2 835 415C836.8 411.8 838 411.8 839.2 411.6C840.4 411.4 841.4 412.4 842.2 414C843 415.6 843.2 418.5 844.2 421C845.2 423.5 847.1 427.1 848.4 429C849.7 430.9 850.7 431.7 852 432.6C853.3 433.5 854.3 434 856 434.6C857.7 435.2 859.7 436.1 862 436C864.3 435.9 868.1 435 870 434.2C871.9 433.4 872.7 432.4 873.4 431C874.1 429.6 873.8 427 874.2 426C874.6 425 875 425.1 875.6 425C876.2 424.9 876.9 424.7 877.8 425.4C878.7 426.1 878.5 424.6 880.8 429C883.1 433.4 888.5 444.3 891.8 452C895.1 459.7 896.9 462.7 900.4 475C903.9 487.3 910.4 513.7 913 526C915.6 538.3 915.2 536.8 916 549C916.8 561.2 917.7 590.7 918 599 M841 410C841.8 409.3 844.5 406.9 846 406C847.5 405.1 848.7 405.1 850 404.8C851.3 404.5 852.5 404.1 854 404.2C855.5 404.3 856.5 404.3 859 405.6C861.5 406.9 866.1 409.1 868.8 412C871.5 414.9 874 421.2 875 423 M846 497L838 495",
  };
  // Ancla de cada dedo en la imagen: centro de la uña (yema) y nudillo (eje de giro al estirarse).
  const ANCHORS = {
    "izq-menique": { tip: [220.1, 430.8], knuckle: [178.7, 595.0] },
    "izq-anular": { tip: [299.3, 417.8], knuckle: [230.8, 595.0] },
    "izq-medio": { tip: [366.6, 415.1], knuckle: [314.5, 595.0] },
    "izq-indice": { tip: [442.6, 425.1], knuckle: [409.5, 595.0] },
    "izq-pulgar": { tip: [461.9, 602.0], knuckle: [467.0, 659.0] },
    "der-pulgar": { tip: [572.2, 561.0], knuckle: [603.7, 649.0] },
    "der-indice": { tip: [656.3, 416.0], knuckle: [669.5, 591.0] },
    "der-medio": { tip: [719.2, 399.8], knuckle: [754.0, 591.0] },
    "der-anular": { tip: [785.1, 410.6], knuckle: [830.8, 591.0] },
    "der-menique": { tip: [858.1, 424.9], knuckle: [892.5, 591.0] },
  };
  // Orden de capas igual al de Figma, y el índice de dedo que usa typing.js.
  const LAYERS = {
    izq: [["base", -1], ["menique", 0], ["anular", 1], ["medio", 2], ["indice", 3], ["pulgar", 4]],
    der: [["base", -1], ["pulgar", 9], ["indice", 5], ["medio", 6], ["anular", 7], ["menique", 8]],
  };
  const ID = ["izq-menique", "izq-anular", "izq-medio", "izq-indice", "izq-pulgar", "der-indice", "der-medio", "der-anular", "der-menique", "der-pulgar"];
  const LEFT_OFFSET = 10, RIGHT_OFFSET = 11; // posiciones extra del arreglo: desplazamiento de cada mano
  const n = value => Math.round(value * 100) / 100;
  const still = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  function measure(board) {
    const area = board.querySelector(".tl-keyboard-keys");
    const rect = area.getBoundingClientRect();
    const rows = area.querySelectorAll(".tl-key-row");
    if (!rect.width || !rows.length) return null;
    // La altura sale de las filas: el SVG compacto vive dentro del área y no debe contarse.
    const height = rows[rows.length - 1].getBoundingClientRect().bottom - rect.top;
    const keys = new Map();
    for (const key of area.querySelectorAll("kbd[data-key]")) {
      const box = key.getBoundingClientRect();
      // El Enter latino ocupa dos tramos: queda el tramo inferior.
      keys.set(key.dataset.key, { x: box.x - rect.x + box.width / 2, y: box.y - rect.y + box.height / 2, width: box.width });
    }
    if (!keys.get("f") || !keys.get(" ")) return null;
    const unit = keys.get("f").width;
    const rowGap = (keys.get("z")?.y ?? keys.get("f").y + unit * 1.1) - keys.get("a").y;
    const semi = keys.has(";") ? ";" : "ñ";
    const home = ["a", "s", "d", "f", null, "j", "k", "l", semi];
    const model = { width: rect.width, height, keys, unit, rowGap, home, extra: rowGap * 1.7 };
    fit(model);
    return model;
  }

  // Escala común y traslado por mano: las yemas del dibujo caen en el centro de ASDF y JKL;.
  function fit(model) {
    const { keys, unit: u, home } = model;
    const hands = [[0, 1, 2, 3], [5, 6, 7, 8]].map(ids => {
      const P = ids.map(i => ANCHORS[ID[i]].tip);
      const Q = ids.map(i => { const k = keys.get(home[i]); return [k.x, k.y + u * .06]; });
      const mean = A => [A.reduce((s, p) => s + p[0], 0) / A.length, A.reduce((s, p) => s + p[1], 0) / A.length];
      return { P, Q, pm: mean(P), qm: mean(Q) };
    });
    let num = 0, den = 0;
    for (const h of hands) h.P.forEach((p, i) => {
      const a = [p[0] - h.pm[0], p[1] - h.pm[1]], b = [h.Q[i][0] - h.qm[0], h.Q[i][1] - h.qm[1]];
      num += a[0] * b[0] + a[1] * b[1];
      den += a[0] * a[0] + a[1] * a[1];
    });
    const k = num / den;
    model.scale = k;
    model.shift = hands.map(h => ({ x: h.qm[0] - k * h.pm[0], y: h.qm[1] - k * h.pm[1] }));
    // Yema en reposo de cada dedo, ya en coordenadas del teclado.
    model.rest = ID.map((id, i) => {
      const [x, y] = ANCHORS[id].tip, t = model.shift[i <= 4 ? 0 : 1];
      return { x: x * k + t.x, y: y * k + t.y };
    });
  }

  // Punta objetivo de cada dedo (0–9) y desplazamiento suave de cada mano (10 y 11).
  function targets(model, combo, active, shiftIndex, compact) {
    const { keys, unit: u, home, rest } = model;
    const goals = [];
    const reach = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
    for (let i = 0; i < 10; i++) {
      let goal = null;
      if (i === 4 || i === 9) {
        // Pulgar: al pulsar Space solo baja un poco sobre la barra.
        if (active === i) goal = { x: rest[i].x, y: rest[i].y - u * .22 };
      } else {
        const shiftKey = shiftIndex === i && active !== i;
        let key = active === i ? keys.get(combo.key) : shiftKey ? keys.get(i < 4 ? "ShiftLeft" : "ShiftRight") : null;
        // Teclas anchas (Shift, Enter, Tab…): el meñique va al borde más cercano, no al centro.
        if (key && key.width > u * 1.4) {
          const dir = i < 4 ? 1 : -1;
          key = { ...key, x: key.x + dir * (key.width / 2 - u * .55) };
        }
        if (key) {
          const homeKey = keys.get(home[i]);
          // Se conserva la misma relación yema-tecla que en la fila guía.
          goal = { x: key.x + rest[i].x - homeKey.x, y: key.y + rest[i].y - homeKey.y };
        }
      }
      if (goal && compact) goal = { x: rest[i].x, y: rest[i].y - u * .4 };
      if (goal && !compact) {
        // Shift lo sostiene la otra mano: casi no la arrastra.
        const side = reach[i <= 4 ? 0 : 1], weight = shiftIndex === i && active !== i ? .4 : 1;
        side.x += (goal.x - rest[i].x) * weight;
        side.y += (goal.y - rest[i].y) * weight;
      }
      goals[i] = goal;
    }
    // La mano acompaña un 30 % del alcance (con tope) para que el gesto se vea natural.
    const offsets = reach.map(r => {
      const len = Math.hypot(r.x, r.y), max = u * .85, k = .3 * Math.min(1, max / (len * .3 || 1));
      return { x: r.x * k, y: r.y * k };
    });
    const result = ID.map((_, i) => {
      const off = offsets[i <= 4 ? 0 : 1];
      return goals[i] ? { ...goals[i], on: true } : { x: rest[i].x + off.x, y: rest[i].y + off.y, on: false };
    });
    result[LEFT_OFFSET] = { ...offsets[0], on: false };
    result[RIGHT_OFFSET] = { ...offsets[1], on: false };
    return result;
  }

  // Estira y gira el dedo anclado a su nudillo para que la yema llegue a la tecla.
  function fingerMatrix(id, tip) {
    const { tip: [rx, ry], knuckle: [kx, ky] } = ANCHORS[id];
    const v0x = rx - kx, v0y = ry - ky, v1x = tip.x - kx, v1y = tip.y - ky;
    const l0 = Math.hypot(v0x, v0y), l1 = Math.hypot(v1x, v1y);
    if (Math.abs(v1x - v0x) + Math.abs(v1y - v0y) < .2) return null;
    const lam = Math.min(1.45, Math.max(.8, l1 / l0));
    const th = Math.atan2(v1y, v1x) - Math.atan2(v0y, v0x), c = Math.cos(th), s = Math.sin(th);
    const ux = v0x / l0, uy = v0y / l0;
    // A = I + (λ − 1)·u·uᵀ (estira a lo largo del dedo), M = R(θ)·A
    const a11 = 1 + (lam - 1) * ux * ux, a12 = (lam - 1) * ux * uy, a22 = 1 + (lam - 1) * uy * uy;
    const m11 = c * a11 - s * a12, m12 = c * a12 - s * a22, m21 = s * a11 + c * a12, m22 = s * a12 + c * a22;
    return `matrix(${n(m11)} ${n(m21)} ${n(m12)} ${n(m22)} ${n(kx - m11 * kx - m12 * ky)} ${n(ky - m21 * kx - m22 * ky)})`;
  }

  function build(svg) {
    const parts = {};
    for (const side of ["izq", "der"]) {
      const g = document.createElementNS(NS, "g");
      g.id = `mano-${side}`;
      g.setAttribute("class", "tl-hand");
      for (const [name, index] of LAYERS[side]) {
        const path = document.createElementNS(NS, "path");
        path.id = `${side}-${name}`;
        path.setAttribute("class", `tl-hand-line${index < 0 ? " tl-hand-base" : ""}`);
        if (index >= 0) path.dataset.finger = index;
        for (const [k, v] of [["d", DRAWING[path.id]], ["fill", "none"], ["stroke", "#80868c"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"]]) path.setAttribute(k, v);
        g.append(path);
        parts[path.id] = path;
      }
      parts[side] = g;
      svg.append(g);
    }
    return parts;
  }

  function draw(state, tips) {
    const { model: { scale: k, shift }, parts } = state;
    ["izq", "der"].forEach((side, h) => {
      const off = tips[h ? RIGHT_OFFSET : LEFT_OFFSET], t = shift[h];
      const tx = t.x + off.x, ty = t.y + off.y;
      const hand = `matrix(${n(k)} 0 0 ${n(k)} ${n(tx)} ${n(ty)})`;
      if (parts[side].getAttribute("transform") !== hand) parts[side].setAttribute("transform", hand);
      for (let i = h ? 5 : 0; i < (h ? 10 : 5); i++) {
        const path = parts[ID[i]], tip = tips[i];
        // Punta objetivo llevada al sistema del dibujo.
        const m = fingerMatrix(ID[i], { x: (tip.x - tx) / k, y: (tip.y - ty) / k });
        if (m) path.setAttribute("transform", m); else path.removeAttribute("transform");
        path.classList.toggle("is-active", !!tip.on);
      }
    });
  }

  function tick(state, time) {
    const dt = Math.min(.05, (time - (state.last || time)) / 1000);
    state.last = time;
    const ease = 1 - Math.exp(-dt * 16);
    const press = Math.max(0, 1 - (performance.now() - state.pressAt) / 160);
    let moving = press > 0;
    state.current = state.goal.map((goal, i) => {
      const from = state.current[i];
      const x = from.x + (goal.x - from.x) * ease, y = from.y + (goal.y - from.y) * ease;
      if (Math.abs(goal.x - x) + Math.abs(goal.y - y) > .3) moving = true;
      return { x, y, on: goal.on };
    });
    // Pulsación: la punta que acaba de escribir baja un poco y vuelve.
    const dip = Math.sin(press * Math.PI) * state.model.unit * .12;
    draw(state, state.current.map((c, i) => state.pressed.has(i) ? { ...c, y: c.y + dip } : c));
    state.frame = moving ? requestAnimationFrame(t => tick(state, t)) : 0;
    if (!moving) state.last = 0;
  }

  function render(board, combo, info, mode) {
    if (mode === true) mode = "over";
    const compact = mode === "below";
    board.classList.toggle("has-hand-guide", mode === "over");
    board.classList.toggle("has-hand-compact", compact);
    let state = states.get(board);
    if (!mode || mode === "off") {
      if (state) cancelAnimationFrame(state.frame);
      board.querySelector(".tl-hands-overlay")?.remove();
      states.delete(board);
      return;
    }
    const model = measure(board);
    if (!model) return;
    if (!state || !state.overlay.isConnected || state.compact !== compact || state.model.width !== model.width) {
      if (state) cancelAnimationFrame(state.frame);
      board.querySelector(".tl-hands-overlay")?.remove();
      const svg = document.createElementNS(NS, "svg");
      svg.classList.add("tl-hands-overlay");
      svg.classList.toggle("is-compact", compact);
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      const parts = build(svg);
      board.querySelector(".tl-keyboard-keys").append(svg);
      state = { overlay: svg, parts, compact, frame: 0, last: 0, pressAt: 0, pressed: new Set() };
      states.set(board, state);
      state.current = null; // el tamaño cambió: sin animar desde la posición vieja
    }
    state.model = model;
    board.style.setProperty("--tl-hands-extra", `${n(model.extra)}px`);
    const homeY = model.keys.get("f").y;
    state.overlay.setAttribute("viewBox", compact
      ? `0 ${n(homeY - model.unit * .7)} ${n(model.width)} ${n(model.height + model.extra - homeY + model.unit * .7)}`
      : `0 0 ${n(model.width)} ${n(model.height + model.extra)}`);
    const active = combo.key ? info.index : -1;
    const shiftIndex = combo.shift ? (info.index <= 3 ? 8 : 0) : -1;
    state.goal = targets(model, combo, active, shiftIndex, compact);
    if (!state.current || still()) {
      state.current = state.goal.map(g => ({ ...g }));
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      draw(state, state.current);
      return;
    }
    if (!state.frame) state.frame = requestAnimationFrame(t => tick(state, t));
  }

  // Llamar justo después de un acierto, antes de pasar a la siguiente tecla.
  function press(board) {
    const state = board && states.get(board);
    if (!state || still() || !state.goal) return;
    state.pressed = new Set(state.goal.map((g, i) => g.on && i < 10 ? i : -1).filter(i => i >= 0));
    state.pressAt = performance.now();
    if (!state.frame) state.frame = requestAnimationFrame(t => tick(state, t));
  }

  window.TypingHands = { render, press };
})();
