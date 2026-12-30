
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Velora Verification Code</title>
</head>

<body style="
    margin: 0;
    padding: 30px 15px;
    background-color: #F5F3EF;
    font-family: Arial, Helvetica, sans-serif;
    color: #252525;
">

<table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
        <td align="center">

            <table width="100%" cellpadding="0" cellspacing="0"
                border="0"
                style="max-width: 520px; background-color: #ffffff;">

                <!-- Brand -->
                <tr>
                    <td align="center"
                        style="padding: 35px 20px; background-color: #F5F3EF;">

                        <h1 style="
                            margin: 0;
                            font-size: 30px;
                            letter-spacing: 5px;
                            color: #252525;
                        ">
                            VELORA
                        </h1>

                        <p style="
                            margin: 8px 0 0;
                            font-size: 10px;
                            letter-spacing: 2px;
                            color: #77736C;
                        ">
                            FASHION • STYLE • CONFIDENCE
                        </p>

                    </td>
                </tr>

                <!-- Main content -->
                <tr>
                    <td style="padding: 40px 30px;">

                        <h2 style="
                            text-align: center;
                            font-size: 24px;
                            margin: 0 0 20px;
                        ">
                            @if($type === 'reset')
                                Reset Your Password
                            @elseif($type === 'login')
                                Verify Your Login
                            @else
                                Verify Your Account
                            @endif
                        </h2>

                        <p style="
                            font-size: 14px;
                            line-height: 1.7;
                            color: #555555;
                            text-align: center;
                        ">
                            Use the verification code below
                            to continue with your Velora account.
                        </p>

                        <!-- OTP -->
                        <table width="100%" cellpadding="0"
                            cellspacing="0" border="0"
                            style="background-color: #F5F3EF; margin: 30px 0;">

                            <tr>
                                <td align="center" style="padding: 25px;">

                                    <p style="
                                        margin: 0 0 15px;
                                        font-size: 11px;
                                        letter-spacing: 2px;
                                        color: #77736C;
                                    ">
                                        YOUR VERIFICATION CODE
                                    </p>

                                    <h1 style="
                                        margin: 0;
                                        font-size: 34px;
                                        letter-spacing: 10px;
                                        color: #252525;
                                    ">
                                        {{ $otpCode }}
                                    </h1>

                                    <p style="
                                        margin: 15px 0 0;
                                        font-size: 12px;
                                        color: #77736C;
                                    ">
                                        This code expires in 5 minutes.
                                    </p>

                                </td>
                            </tr>
                        </table>

                        <p style="
                            font-size: 13px;
                            line-height: 1.7;
                            color: #777777;
                            text-align: center;
                        ">
                            If you didn't request this code,
                            please ignore this email.
                            Never share your verification code with anyone.
                        </p>

                    </td>
                </tr>

                <!-- Footer -->
                <tr>
                    <td align="center"
                        style="
                            padding: 20px;
                            background-color: #F5F3EF;
                            border-top: 1px solid #E8E5DF;
                        ">

                        <p style="
                            margin: 0;
                            font-size: 11px;
                            color: #888888;
                        ">
                            © {{ date('Y') }} VELORA.
                            All rights reserved.
                        </p>

                    </td>
                </tr>

            </table>

        </td>
    </tr>
</table>

</body>
</html>
